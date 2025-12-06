"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ITEM_CATEGORIES } from "@/lib/constants";

export function ReportForm() {
  const router = useRouter();
  const [type, setType] = useState<"lost" | "found">("lost");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState(ITEM_CATEGORIES[0]);
  const [images, setImages] = useState<string[]>([]);
  const [verificationQuestion, setVerificationQuestion] = useState("");
  const [verificationAnswer, setVerificationAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (type === "lost") {
      setVerificationQuestion("");
      setVerificationAnswer("");
    }
  }, [type]);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    if (images.length + files.length > 4) {
      setError("You can upload up to 4 images per report.");
      return;
    }

    for (const file of files) {
      const data = new FormData();
      data.append("file", file);
      const response = await fetch("/api/uploads", { method: "POST", body: data });
      if (!response.ok) {
        setError("Upload failed. Try again.");
        return;
      }
      const payload = await response.json();
      setError(null);
      setImages((prev) => [...prev, payload.url]);
    }
    event.target.value = "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const body: Record<string, unknown> = {
        type,
        title,
        description,
        date,
        location,
        category,
        images,
      };

      if (type === "found") {
        body.verificationQuestion = verificationQuestion.trim();
        body.verificationAnswer = verificationAnswer.trim();
      }

      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.message ?? "Unable to submit report");
      }

      await response.json();
      router.push("/my-reports");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex gap-3">
        {(["lost", "found"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setType(option)}
            className={`flex-1 rounded-2xl border px-4 py-3 text-sm font-semibold ${
              type === option
                ? "border-brand bg-brand text-white"
                : "border-slate-200 text-slate-600"
            }`}
          >
            {option === "lost" ? "Lost item" : "Found item"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-slate-600">Title</label>
          <input
            type="text"
            required
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600">Category</label>
          <select
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-slate-600">Description</label>
        <textarea
          required
          rows={5}
          className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe the item, distinguishing marks, and context"
        />
      </div>

      {type === "found" && (
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
          <p className="text-sm font-semibold text-indigo-700">Verification step</p>
          <p className="mt-1 text-xs text-indigo-600">
            Ask a question only the true owner can answer. The response is stored securely and
            hidden from other users.
          </p>
          <div className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Verification question
              </label>
              <input
                type="text"
                required
                value={verificationQuestion}
                onChange={(event) => setVerificationQuestion(event.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2"
                placeholder="Example: What color is the stitching on the backpack?"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Correct answer
              </label>
              <input
                type="text"
                required
                value={verificationAnswer}
                onChange={(event) => setVerificationAnswer(event.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2"
                placeholder="Expected answer"
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-slate-600">Date</label>
          <input
            type="date"
            required
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600">Location</label>
          <input
            type="text"
            required
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-slate-600">Upload images</label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleUpload}
          className="mt-1 w-full rounded-2xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500"
        />
        {images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {images.map((url) => (
              <Image
                key={url}
                src={url}
                alt="Uploaded preview"
                width={80}
                height={80}
                className="h-20 w-20 rounded-xl object-cover"
              />
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-brand px-5 py-3 font-semibold text-white shadow-lg disabled:opacity-75"
      >
        {loading ? "Submitting..." : "Submit report"}
      </button>
    </form>
  );
}
