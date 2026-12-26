import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function ProfilePage() {
  const { user, updateProfile, uploadProfilePhoto } = useAuth();
  const [form, setForm] = useState({
    username: "",
    displayName: "",
    bio: "",
    discoveryEnabled: true,
  });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [photoSource, setPhotoSource] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const dragStartRef = useRef(null);

  useEffect(() => {
    if (user) {
      setForm({
        username: user.username,
        displayName: user.displayName,
        bio: user.bio,
        discoveryEnabled: user.privacy.discoveryEnabled,
      });
      setPhotoSource(user.profilePhoto || "");
    }
  }, [user]);

  useEffect(() => {
    return () => {
      if (photoSource?.startsWith("blob:")) {
        URL.revokeObjectURL(photoSource);
      }
    };
  }, [photoSource]);

  function updateField(event) {
    const { name, type, checked, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    setSubmitting(true);

    try {
      if (selectedPhoto) {
        const croppedPhoto = await createCroppedPhoto(
          photoSource,
          zoom,
          offsetX,
          offsetY,
        );
        const uploadedUser = await uploadProfilePhoto(croppedPhoto);
        setPhotoSource(uploadedUser.profilePhoto);
        setSelectedPhoto(null);
        setZoom(1);
        setOffsetX(0);
        setOffsetY(0);
      }

      await updateProfile({
        username: form.username,
        displayName: form.displayName,
        bio: form.bio,
        privacy: { discoveryEnabled: form.discoveryEnabled },
      });
      setStatus("Profile saved.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function choosePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Choose an image from your photo library.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("The selected photo must be 5 MB or smaller.");
      return;
    }

    setError("");
    setSelectedPhoto(file);
    setPhotoSource(URL.createObjectURL(file));
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  }

  function startDrag(event) {
    if (!photoSource) {
      return;
    }

    dragStartRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      offsetX,
      offsetY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePhoto(event) {
    if (!dragStartRef.current) {
      return;
    }

    setOffsetX(
      clamp(
        dragStartRef.current.offsetX +
          event.clientX -
          dragStartRef.current.pointerX,
        -80,
        80,
      ),
    );
    setOffsetY(
      clamp(
        dragStartRef.current.offsetY +
          event.clientY -
          dragStartRef.current.pointerY,
        -80,
        80,
      ),
    );
  }

  function stopDrag() {
    dragStartRef.current = null;
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#FF4F91]">
          Account
        </p>
        <h1 className="mt-2 text-[28px] font-extrabold leading-[34px] tracking-[-0.04em] text-[#F4F0FA]">
          Your profile
        </h1>
        <p className="mt-2 text-sm leading-5 text-[#9693A2]">
          Control how your profile appears and whether you can be discovered.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#292735] bg-[#15151D] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#F4F0FA]">
            Tune your music taste
          </h2>
          <p className="mt-1 text-sm text-[#9693A2]">
            Add favourite artists, songs, genres and languages.
          </p>
        </div>
        <Link
          className="rounded-lg bg-[#B64CFF] px-4 py-2 text-center text-sm font-bold text-[#0B0B0F]"
          to="/music-profile"
        >
          Open Taste Onboarding
        </Link>
      </div>

      <form
        className="space-y-6 rounded-[20px] border border-[#292735] bg-[#1B1A24] p-8"
        onSubmit={submit}
      >
        <section aria-labelledby="photo-heading">
          <h2
            id="photo-heading"
            className="text-sm font-semibold text-[#F4F0FA]"
          >
            Profile photo
          </h2>
          <p className="mt-1 text-sm text-[#9693A2]">
            Choose a photo from your device, then zoom or drag it to set the
            circle crop.
          </p>

          <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
            <div
              className="relative h-40 w-40 shrink-0 cursor-grab overflow-hidden rounded-full border-2 border-[#B64CFF] bg-[#15151D] active:cursor-grabbing"
              style={{ touchAction: "none" }}
              onPointerDown={startDrag}
              onPointerMove={movePhoto}
              onPointerUp={stopDrag}
              onPointerCancel={stopDrag}
            >
              {photoSource ? (
                <img
                  className="h-full w-full select-none object-cover"
                  src={photoSource}
                  alt="Profile photo crop preview"
                  draggable="false"
                  style={{
                    transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
                  }}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-4xl font-semibold text-[#B64CFF]">
                  {user?.displayName?.slice(0, 1).toUpperCase() || "A"}
                </span>
              )}
            </div>

            <div className="flex-1 space-y-4">
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-[#292735] bg-[#15151D] px-4 py-2 text-sm font-bold text-[#F4F0FA] hover:border-[#B64CFF]">
                Choose photo
                <input
                  className="sr-only"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={choosePhoto}
                />
              </label>

              {photoSource && (
                <label className="block text-sm text-[#F4F0FA]">
                  Zoom
                  <input
                    className="mt-2 w-full accent-[#B64CFF]"
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                  />
                </label>
              )}

              <p className="text-xs leading-5 text-[#9693A2]">
                JPEG, PNG or WebP up to 5 MB. The image will be cropped to a
                circle and saved as a JPEG.
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-[#F4F0FA]">
            Username
            <input
              className="mt-2 w-full rounded-lg border border-[#292735] bg-[#15151D] px-4 py-2 text-sm text-[#F4F0FA] outline-none focus:border-[#B64CFF]"
              name="username"
              value={form.username}
              onChange={updateField}
              required
            />
          </label>
          <label className="block text-sm font-semibold text-[#F4F0FA]">
            Display name
            <input
              className="mt-2 w-full rounded-lg border border-[#292735] bg-[#15151D] px-4 py-2 text-sm text-[#F4F0FA] outline-none focus:border-[#B64CFF]"
              name="displayName"
              value={form.displayName}
              onChange={updateField}
              required
            />
          </label>
        </div>

        <label className="block text-sm font-semibold text-[#F4F0FA]">
          Short bio
          <textarea
            className="mt-2 w-full rounded-lg border border-[#292735] bg-[#15151D] px-4 py-2 text-sm text-[#F4F0FA] outline-none focus:border-[#B64CFF]"
            name="bio"
            value={form.bio}
            onChange={updateField}
            rows={4}
            maxLength={160}
          />
          <span className="mt-1 block text-xs text-[#9693A2]">
            {form.bio.length}/160
          </span>
        </label>

        <label className="flex items-start gap-3 rounded-xl border border-[#292735] bg-[#15151D] p-4">
          <input
            className="mt-1 h-4 w-4 accent-[#B64CFF]"
            name="discoveryEnabled"
            type="checkbox"
            checked={form.discoveryEnabled}
            onChange={updateField}
          />
          <span>
            <span className="block font-semibold text-[#F4F0FA]">
              Allow discovery
            </span>
            <span className="mt-1 block text-sm text-[#9693A2]">
              Let eligible users find your profile in future Soulmate matching.
            </span>
          </span>
        </label>

        {error && (
          <p role="alert" className="text-sm text-[#FF5449]">
            {error}
          </p>
        )}
        {status && (
          <p role="status" className="text-sm text-[#34D399]">
            {status}
          </p>
        )}

        <button
          className="rounded-lg bg-[#B64CFF] px-6 py-2 text-sm font-bold text-[#0B0B0F] transition-opacity hover:opacity-90 disabled:opacity-60"
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Saving…" : "Save profile"}
        </button>
      </form>
    </main>
  );
}

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

async function createCroppedPhoto(source, zoom, offsetX, offsetY) {
  const image = await loadImage(source);
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");

  const scale =
    Math.max(
      canvas.width / image.naturalWidth,
      canvas.height / image.naturalHeight,
    ) * zoom;
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  const x = (canvas.width - width) / 2 + offsetX * 3.2;
  const y = (canvas.height - height) / 2 + offsetY * 3.2;

  context.drawImage(image, x, y, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Unable to prepare profile photo")),
      "image/jpeg",
      0.92,
    );
  });
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("Unable to load the selected photo"));
    image.src = source;
  });
}
