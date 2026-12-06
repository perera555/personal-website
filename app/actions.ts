"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, isAdmin, isPasswordConfigured, startSession } from "@/lib/auth";
import { addMessage, CONTENT_TAG, getContent, sanitizeContent, saveContent, updateMessages } from "@/lib/content";
import { POSTS_TAG, removePost, upsertPost } from "@/lib/posts";
import { FILE_MAX_BYTES, removeUpload, saveUpload } from "@/lib/files";
import { CV_MAX_BYTES, CV_TAG, getCvFile, removeCv, saveCv } from "@/lib/cv";
import { getProjectForPurchase, PROJECTS_TAG, removeProject, upsertProject } from "@/lib/projects";
import { addSocialPost, parseSocialLink, removeSocialPost, SOCIAL_TAG } from "@/lib/social";
import { addUpdate, removeUpdate, safeLink, setUpdatePublished, UPDATES_TAG } from "@/lib/updates";
import Anthropic from "@anthropic-ai/sdk";
import { applyCvDetails, clearCvDraft, cvReaderConfigured, getCvDraft, readCvDetails, saveCvDraft } from "@/lib/cv-reader";

export type FormState = { ok?: boolean; error?: string; message?: string; saved?: string };

/* ---------------- Auth ---------------- */

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isPasswordConfigured()) {
    return { error: "Admin password isn't set up. Add ADMIN_PASSWORD (8+ characters) to .env.local and restart." };
  }
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { error: "Wrong password." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Unauthorized");
}

/* ---------------- Content ---------------- */

export async function saveSiteContent(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  let parsed: unknown;
  try {
    parsed = JSON.parse(String(formData.get("content") ?? ""));
  } catch {
    return { error: "Could not read the form data." };
  }
  const content = sanitizeContent(parsed);
  if (!content.profile.name) return { error: "Your name can't be empty." };

  const before = await getContent();
  try {
    await saveContent(content);
  } catch {
    return { error: "Saving failed — the server can't write to the content folder." };
  }
  // Delete certificate files that were removed or replaced, so they don't take up space.
  const kept = new Set(content.certifications.map((x) => x.file));
  await Promise.all(
    before.certifications.map((x) => (x.file && !kept.has(x.file) ? removeUpload(x.file) : null)),
  ).catch(() => {});
  updateTag(CONTENT_TAG);
  // Send back the cleaned-up version so the editor shows exactly what was stored.
  return { ok: true, message: "Saved. Your website is updated.", saved: JSON.stringify(content) };
}

/* ---------------- Blog ---------------- */

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(String(formData.get("post") ?? ""));
  } catch {
    return { error: "Could not read the form data." };
  }
  const id = String(formData.get("id") ?? "") || null;
  if (!String(input.title ?? "").trim()) return { error: "Please give the post a title." };

  let post;
  try {
    post = await upsertPost(input, id, new Date().toISOString());
  } catch {
    return { error: "Saving failed — the server can't write to the content folder." };
  }
  updateTag(POSTS_TAG);
  if (!id) redirect(`/admin?tab=blog&post=${post.id}&created=1`);
  return {
    ok: true,
    message: post.published ? "Saved and published." : "Saved as draft.",
    saved: JSON.stringify(post),
  };
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  await removePost(String(formData.get("id")));
  updateTag(POSTS_TAG);
  redirect("/admin?tab=blog");
}

/* ---------------- Apps & projects ---------------- */

export async function saveProject(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(String(formData.get("project") ?? ""));
  } catch {
    return { error: "Could not read the form data." };
  }
  const id = String(formData.get("id") ?? "") || null;
  if (!String(input.title ?? "").trim()) return { error: "Please give it a name." };

  let project;
  try {
    project = await upsertProject(input, id, new Date().toISOString());
  } catch {
    return { error: "Saving failed — please try again." };
  }
  updateTag(PROJECTS_TAG);
  if (!id) redirect(`/admin?tab=projects&project=${project.id}&created=1`);
  return {
    ok: true,
    message: project.published ? "Saved and published." : "Saved as draft.",
    saved: JSON.stringify(project),
  };
}

export async function deleteProject(formData: FormData) {
  await requireAdmin();
  await removeProject(String(formData.get("id")));
  updateTag(PROJECTS_TAG);
  redirect("/admin?tab=projects");
}

/* ---------------- File upload (certificates) ---------------- */

export async function uploadFile(formData: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Please choose a file." };
  if (file.size > FILE_MAX_BYTES) return { error: "Too big. Please use a file under 3 MB." };
  try {
    const url = await saveUpload(file.name, Buffer.from(await file.arrayBuffer()));
    return url ? { url } : { error: "Please upload a PDF, JPG, PNG or WEBP file." };
  } catch {
    return { error: "Upload failed — please try again." };
  }
}

/* ---------------- Certificate copy requests ---------------- */

export async function requestCertificate(_prev: FormState, formData: FormData): Promise<FormState> {
  if (String(formData.get("website") ?? "")) return { ok: true, message: "Thanks! Your request has been sent." };

  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().slice(0, 200);
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 1000);
  const title = String(formData.get("title") ?? "");

  if (!name) return { error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Please enter a valid email address." };

  // Look the certificate up on the server — never trust a file link sent by the browser.
  const cert = (await getContent()).certifications.find((x) => x.title === title && x.file);
  if (!cert?.file) return { error: "Sorry, that certificate isn't available." };

  try {
    await addMessage({
      id: crypto.randomUUID(),
      name,
      email,
      message: `Requested a copy of the certificate: ${cert.title}${reason ? `

Reason: ${reason}` : ""}`,
      createdAt: new Date().toISOString(),
      read: false,
      request: { title: cert.title, file: cert.file },
    });
  } catch {
    return { error: "Sorry, the request couldn't be sent. Please try again." };
  }
  return { ok: true, message: "Thanks! I'll check your request and email you a link." };
}

/* ---------------- Paid app purchase requests ---------------- */

export async function requestPurchase(_prev: FormState, formData: FormData): Promise<FormState> {
  if (String(formData.get("website") ?? "")) return { ok: true, message: "Thanks! Your order has been sent." };

  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().slice(0, 200);
  const reference = String(formData.get("reference") ?? "").trim().slice(0, 300);
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000);

  if (!name) return { error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Please enter a valid email address." };
  if (!reference) return { error: "Please enter your payment reference, so I can find your payment." };

  const app = await getProjectForPurchase(String(formData.get("id") ?? ""));
  if (!app) return { error: "Sorry, this app can't be bought right now." };

  try {
    await addMessage({
      id: crypto.randomUUID(),
      name,
      email,
      message: `Bought the app: ${app.title}${app.price ? ` (${app.price})` : ""}
Payment reference: ${reference}${note ? `

Note: ${note}` : ""}`,
      createdAt: new Date().toISOString(),
      read: false,
      request: { kind: "app", title: app.title, file: app.privateUrl },
    });
  } catch {
    return { error: "Sorry, your order couldn't be sent. Please try again." };
  }
  return {
    ok: true,
    message: "Thank you! I'll check your payment and email you the download link — usually within 24 hours.",
  };
}

/* ---------------- CV upload ---------------- */

export async function uploadCv(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const file = formData.get("cv");
  if (!(file instanceof File) || file.size === 0) return { error: "Please choose your CV file first." };
  if (file.size > CV_MAX_BYTES) return { error: "That file is too big. Please use a PDF under 3 MB." };

  const bytes = Buffer.from(await file.arrayBuffer());
  // Every real PDF starts with "%PDF"
  if (bytes.subarray(0, 4).toString("latin1") !== "%PDF") return { error: "Please upload a PDF file." };

  const name = file.name.replace(/[^\w.\- ]+/g, "").slice(0, 100) || "cv.pdf";
  const fileName = name.toLowerCase().endsWith(".pdf") ? name : `${name}.pdf`;
  try {
    await saveCv(fileName, bytes, new Date().toISOString());
  } catch {
    return { error: "Saving failed — please try again." };
  }
  updateTag(CV_TAG);

  // Read the details from the new CV; they wait as a draft until "Apply to website" is pressed.
  const read = await readCvIntoDraft(fileName, bytes);
  refresh();
  return read.error
    ? { ok: true, message: `Your CV PDF is uploaded. ${read.error}` }
    : { ok: true, message: "Your CV is uploaded and your details were read. Check them below, then press “Apply to website”." };
}

async function readCvIntoDraft(fileName: string, bytes: Buffer): Promise<{ error?: string }> {
  if (!cvReaderConfigured()) {
    return { error: "To update your details from the CV automatically, add ANTHROPIC_API_KEY in Vercel (and .env.local)." };
  }
  try {
    const details = await readCvDetails(bytes);
    await saveCvDraft({ fileName, createdAt: new Date().toISOString(), details });
    return {};
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return { error: "Reading the CV failed: the ANTHROPIC_API_KEY is not valid." };
    if (e instanceof Anthropic.RateLimitError) return { error: "Reading the CV is busy right now — press “Read details again” in a minute." };
    if (e instanceof Anthropic.APIError) return { error: `Reading the CV failed (error ${e.status}). Press “Read details again” to retry.` };
    return { error: e instanceof Error ? e.message : "Reading the CV failed. Press “Read details again” to retry." };
  }
}

/** Reads the details again from the CV already uploaded. */
export async function rereadCv(_prev: FormState, _formData: FormData): Promise<FormState> {
  await requireAdmin();
  const cv = await getCvFile();
  if (!cv) return { error: "Upload your CV first." };
  const read = await readCvIntoDraft(cv.info.fileName, cv.bytes);
  refresh();
  return read.error ? { error: read.error } : { ok: true, message: "Details read. Check them below, then press “Apply to website”." };
}

/** Puts the CV's details on the website (all public pages update). */
export async function applyCvDraft() {
  await requireAdmin();
  const draft = await getCvDraft();
  if (!draft) return;
  await saveContent(sanitizeContent(applyCvDetails(await getContent(), draft.details)));
  await clearCvDraft();
  updateTag(CONTENT_TAG);
  refresh();
}

export async function discardCvDraft() {
  await requireAdmin();
  await clearCvDraft();
  refresh();
}

export async function deleteCv() {
  await requireAdmin();
  await removeCv();
  await clearCvDraft();
  updateTag(CV_TAG);
  refresh();
}

/* ---------------- Social posts ---------------- */

export async function addSocialLink(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseSocialLink(String(formData.get("url") ?? "").slice(0, 3000));
  if (!parsed) {
    return {
      error:
        "That link wasn't recognised. Paste the link of one post from Facebook, Instagram, LinkedIn or YouTube (starting with https://).",
    };
  }
  try {
    await addSocialPost({
      ...parsed,
      id: crypto.randomUUID(),
      note: String(formData.get("note") ?? "").trim().slice(0, 300),
      addedAt: new Date().toISOString(),
    });
  } catch {
    return { error: "Saving failed — please try again." };
  }
  updateTag(SOCIAL_TAG);
  refresh();
  return { ok: true, message: `Added your ${parsed.platform} post to the website.` };
}

export async function deleteSocialLink(formData: FormData) {
  await requireAdmin();
  await removeSocialPost(String(formData.get("id")));
  updateTag(SOCIAL_TAG);
  refresh();
}

/* ---------------- App updates ---------------- */

export async function addAppUpdate(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const field = (name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);
  const title = field("title", 150);
  const message = field("message", 2000);
  const rawLink = field("link", 500);
  const link = safeLink(rawLink);
  const date = field("date", 10);
  if (!title) return { error: "Please add a title." };
  if (rawLink && !link) return { error: "The link must start with https:// or / (for a page on this site)." };
  try {
    await addUpdate({
      id: crypto.randomUUID(),
      title,
      message,
      version: field("version", 40),
      link,
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : new Date().toISOString().slice(0, 10),
      published: formData.get("published") === "on",
      createdAt: new Date().toISOString(),
    });
  } catch {
    return { error: "Saving failed — please try again." };
  }
  updateTag(UPDATES_TAG);
  refresh();
  return { ok: true, message: formData.get("published") === "on" ? "Update published on the website." : "Saved as hidden (draft)." };
}

export async function toggleAppUpdate(formData: FormData) {
  await requireAdmin();
  await setUpdatePublished(String(formData.get("id")), formData.get("publish") === "1");
  updateTag(UPDATES_TAG);
  refresh();
}

export async function deleteAppUpdate(formData: FormData) {
  await requireAdmin();
  await removeUpdate(String(formData.get("id")));
  updateTag(UPDATES_TAG);
  refresh();
}

/* ---------------- Contact form ---------------- */

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  // Hidden "website" field: real people leave it empty, spam bots fill it in.
  if (String(formData.get("website") ?? "")) return { ok: true, message: "Thanks! Your message has been sent." };

  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().slice(0, 200);
  const message = String(formData.get("message") ?? "").trim().slice(0, 5000);

  if (!name || !message) return { error: "Please fill in your name and a message." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Please enter a valid email address." };

  try {
    await addMessage({
      id: crypto.randomUUID(),
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    });
  } catch {
    return { error: "Sorry, the message couldn't be sent. Please email me directly." };
  }
  return { ok: true, message: "Thanks! Your message has been sent." };
}

export async function markMessageRead(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const read = formData.get("read") === "true";
  await updateMessages((all) => all.map((m) => (m.id === id ? { ...m, read } : m)));
  refresh();
}

export async function decideRequest(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = formData.get("decision") === "approve" ? "approved" : "declined";
  await updateMessages((all) =>
    all.map((m) => (m.id === id && m.request ? { ...m, read: true, request: { ...m.request, status } } : m)),
  );
  refresh();
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await updateMessages((all) => all.filter((m) => m.id !== id));
  refresh();
}
