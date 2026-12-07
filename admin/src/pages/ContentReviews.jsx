import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Star, Trash2, Check } from "lucide-react";
import { backendUrl } from "../App";
import { useLiveSync } from "../hooks/useLiveSync";

const ContentReviews = ({ token }) => {
  const [settings, setSettings] = useState({
    announcementText: "",
    heroEyebrow: "",
    heroHeadline: "",
    heroSubheadline: "",
    heroPrimaryCta: "",
    heroSecondaryCta: "",
  });
  const [reviews, setReviews] = useState([]);

  const loadAll = useCallback(async () => {
    if (!token) return;
    try {
      const [sRes, rRes] = await Promise.all([
        axios.get(`${backendUrl}/api/store/settings`),
        axios.get(`${backendUrl}/api/store/reviews`, { headers: { token } }),
      ]);
      if (sRes.data.success && sRes.data.settings) {
        setSettings((p) => ({ ...p, ...sRes.data.settings }));
      }
      if (rRes.data.success) {
        setReviews(rRes.data.reviews || []);
      }
    } catch (err) {
      toast.error(err.message);
    }
  }, [token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useLiveSync(
    {
      reviews_changed: loadAll,
      settings_changed: loadAll,
    },
    loadAll
  );

  const saveBannerSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${backendUrl}/api/store/settings`,
        { settings },
        { headers: { token } }
      );
      if (res.data.success) toast.success("Storefront content updated");
      else toast.error(res.data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const moderate = async (id, opts) => {
    await axios.post(
      `${backendUrl}/api/store/reviews/moderate`,
      { id, ...opts },
      { headers: { token } }
    );
    loadAll();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#C8B394] pb-4">
        <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
          Editorial & Reviews
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
          Storefront <span className="italic text-[#694630]">Content & Reviews</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Homepage Hero & Banner CMS */}
        <form
          onSubmit={saveBannerSettings}
          className="lg:col-span-6 bg-[#E9DDC7]/60 border border-[#896447] carved-frame p-6 space-y-4"
        >
          <h2 className="font-editorial text-2xl text-[#211A15] border-b border-[#C8B394] pb-2">
            Homepage Banners & Copy
          </h2>

          <div>
            <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
              Top Royal Announcement Strip
            </label>
            <input
              type="text"
              value={settings.announcementText || ""}
              onChange={(e) =>
                setSettings((p) => ({ ...p, announcementText: e.target.value }))
              }
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
              Hero Eyebrow
            </label>
            <input
              type="text"
              value={settings.heroEyebrow || ""}
              onChange={(e) =>
                setSettings((p) => ({ ...p, heroEyebrow: e.target.value }))
              }
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
              Hero Editorial Headline
            </label>
            <input
              type="text"
              value={settings.heroHeadline || ""}
              onChange={(e) =>
                setSettings((p) => ({ ...p, heroHeadline: e.target.value }))
              }
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
              Hero Narrative Subheadline
            </label>
            <textarea
              value={settings.heroSubheadline || ""}
              onChange={(e) =>
                setSettings((p) => ({ ...p, heroSubheadline: e.target.value }))
              }
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-xs h-24 resize-none"
            />
          </div>

          <button
            type="submit"
            className="btn-wooden wood-grain-walnut px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
          >
            Publish Storefront Copy
          </button>
        </form>

        {/* Reviews Moderation */}
        <div className="lg:col-span-6 bg-[#F5F0E5] border border-[#C8B394] p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-[#211A15] border-b border-[#C8B394] pb-2">
            Patron Reflections ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <p className="text-sm text-[#694630]">
              Customer reviews submitted on product pages will appear here for
              moderation.
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="border border-[#C8B394] bg-[#E9DDC7]/40 p-4 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#211A15]">
                      {r.user_name}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[...Array(r.rating || 5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-3 h-3 fill-[#AD8A50] text-[#AD8A50]"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-[#4A2E22] mt-1.5">{r.comment}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => moderate(r.id, { approved: !r.approved })}
                      className={`px-2.5 py-1 border text-[10px] font-crest uppercase inline-flex items-center gap-1 cursor-pointer ${
                        r.approved
                          ? "bg-[#38251B] text-[#E9DDC7] border-[#AD8A50]"
                          : "bg-[#F5F0E5] text-[#694630] border-[#C8B394]"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      {r.approved ? "Approved" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() => moderate(r.id, { remove: true })}
                      className="p-1 text-[#7A2E26] border border-[#C8B394] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentReviews;
