// My own profile: see it, change my name, change my picture
// The lines below bring in the tools and files we need here
const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { supabaseAdmin } = require("../config/supabase");
const HttpError = require("../utils/httpError");
const { unwrap } = require("../utils/database");
const { requireText } = require("../utils/validation");

// A router is a small group of addresses. app.js connects it to the main app
const router = express.Router();

// The profile columns we ever send back
const PROFILE_COLUMNS = "id, full_name, email, avatar_url, role, created_at";
const BUCKET = "avatars";                  // the Supabase Storage "bucket" (main folder) for pictures
const MAX_PICTURE_BYTES = 1024 * 1024;     // 1 MB maximum

router.use(requireAuth); // every route in this file needs login

// GET /api/profile/me: my profile
router.get("/me", async (req, res) => {
    const profile = unwrap(await req.db
        .from("profiles").select(PROFILE_COLUMNS).eq("id", req.user.id).maybeSingle());
    if (!profile) throw new HttpError(404, "Profile not found. Try logging out and in again.");
    res.json({ profile });
});

// PUT /api/profile/me: change my name
router.put("/me", async (req, res) => {
    // The name must have 2 to 100 letters
    const fullName = requireText(req.body?.full_name, "Full name", { min: 2, max: 100 });
    const profile = await updateOwnProfile(req, { full_name: fullName });
    res.json({ message: "Profile updated successfully.", profile });
});

// PUT /api/profile/avatar: the request body IS the JPEG file.
// express.raw reads it as raw bytes, only for image/jpeg, max 1 MB
router.put("/avatar", express.raw({ type: "image/jpeg", limit: MAX_PICTURE_BYTES }), async (req, res) => {
    const picture = req.body;
    // Every real JPEG starts with the bytes ff d8 ff. We check the file itself, not just its label
    if (!Buffer.isBuffer(picture) || picture.subarray(0, 3).toString("hex") !== "ffd8ff") {
        throw new HttpError(400, "The picture must be a JPEG image.");
    }

    // One folder per user, and a new file name each time so browsers don't show the old picture
    const path = `${req.user.id}/${Date.now()}.jpg`;
    await uploadPicture(path, picture);

    // Ask Storage for the public web address of the new file
    const { data } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(path);
    const profile = await updateOwnProfile(req, { avatar_url: data.publicUrl });
    await removePictures(req.user.id, path); // delete the user's older pictures

    res.json({ message: "Profile picture saved.", profile });
});

// DELETE /api/profile/avatar: remove my picture
router.delete("/avatar", async (req, res) => {
    const profile = await updateOwnProfile(req, { avatar_url: null });
    await removePictures(req.user.id);
    res.json({ message: "Profile picture removed.", profile });
});

// Updates my own row. Database rules + column permissions mean only
// name and avatar can change; nobody can make themselves an admin here
async function updateOwnProfile(req, changes) {
    return unwrap(await req.db
        .from("profiles").update(changes).eq("id", req.user.id).select(PROFILE_COLUMNS).single());
}

// Saves the picture into Storage
async function uploadPicture(path, picture) {
    const upload = () => supabaseAdmin.storage.from(BUCKET)
        .upload(path, picture, { contentType: "image/jpeg", cacheControl: "31536000" });

    let { error } = await upload();
    // First picture ever: the bucket doesn't exist yet, so create it and retry
    if (/bucket not found/i.test(error?.message || "")) {
        await supabaseAdmin.storage.createBucket(BUCKET, {
            public: true, fileSizeLimit: MAX_PICTURE_BYTES, allowedMimeTypes: ["image/jpeg"]
        });
        ({ error } = await upload());
    }
    if (error) throw error;
}

// Deletes this user's stored pictures except `keepPath`. A failure only leaves an unused file
async function removePictures(userId, keepPath) {
    const bucket = supabaseAdmin.storage.from(BUCKET);
    const { data: files } = await bucket.list(userId);                        // list my folder
    const old = (files || []).map(f => `${userId}/${f.name}`).filter(p => p !== keepPath);
    if (!old.length) return;                                                  // nothing to delete
    const { error } = await bucket.remove(old);
    if (error) console.error("Could not delete old profile pictures:", error.message);
}

// Share this router so other files can use it
module.exports = router;
