"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Eye,
  Loader2,
  LogOut,
  Save,
  ShieldCheck,
  UserCircle2,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  getMyProfile,
  saveMyProfile,
  uploadProfileImageFile,
} from "@/lib/profileApi";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type UserRole = "customer" | "artist" | "sessionist" | "organizer";

type UserData = {
  id: string;
  full_name: string;
  username: string;
  email: string;
  role: UserRole;
  phone: string;
  birthday?: string;
  email_verified?: number | null;
};

type ProfileResponse = {
  role: UserRole;
  user: {
    id?: string | number;
    full_name?: string | null;
    username?: string | null;
    email?: string | null;
    phone?: string | null;
    birthday?: string | null;
    profile_image_url?: string | null;
    email_verified?: number | null;
  };
  profile: Record<string, any> | null;
};

const emptyByRole: Record<UserRole, Record<string, any>> = {
  customer: {
    nickname: "",
    bio: "",
    city: "",
    barangay: "",
    preferred_genre: "",
    timezone: "",
    receive_email_notifications: true,
    receive_sms_alerts: false,
    profile_image_url: "",
    cover_image_url: "",
  },
  artist: {
    bio: "",
    city: "",
    barangay: "",
    genre: "",
    talent_fee: "",
    facebook_url: "",
    instagram_url: "",
    youtube_url: "",
    spotify_url: "",
    profile_image_url: "",
    cover_image_url: "",
  },
  sessionist: {
    display_name: "",
    bio: "",
    city: "",
    barangay: "",
    genre: "",
    instruments: "",
    talent_fee: "",
    experience_years: "",
    facebook_url: "",
    instagram_url: "",
    youtube_url: "",
    profile_image_url: "",
    cover_image_url: "",
  },
  organizer: {
    organizer_name: "",
    company_name: "",
    bio: "",
    city: "",
    barangay: "",
    street_address: "",
    business_email: "",
    business_phone: "",
    facebook_url: "",
    instagram_url: "",
    website_url: "",
    profile_image_url: "",
    cover_image_url: "",
  },
};

function mapBackendUser(payload: ProfileResponse): UserData {
  const { role, user } = payload;

  return {
    id: String(user.id ?? ""),
    full_name: user.full_name ?? "",
    username: user.username ?? "",
    email: user.email ?? "",
    role,
    phone: user.phone ?? "",
    birthday: user.birthday ?? "",
    email_verified: user.email_verified ?? null,
  };
}

function normalizeProfilePayload(
  role: UserRole,
  profileData: Record<string, any>,
) {
  const payload = { ...profileData };
  if (role === "customer") {
  payload.receive_email_notifications = Boolean(payload.receive_email_notifications);
  payload.receive_sms_alerts = Boolean(payload.receive_sms_alerts);
}

  if (role === "artist") {
    payload.talent_fee =
      payload.talent_fee === "" || payload.talent_fee == null
        ? null
        : Number(payload.talent_fee);
  }

  if (role === "sessionist") {
    payload.talent_fee =
      payload.talent_fee === "" || payload.talent_fee == null
        ? null
        : Number(payload.talent_fee);

    payload.experience_years =
      payload.experience_years === "" || payload.experience_years == null
        ? null
        : Number(payload.experience_years);
  }

  if (payload.profile_image_url === "") payload.profile_image_url = null;
  if (payload.cover_image_url === "") payload.cover_image_url = null;

  return payload;
}

function getPublicProfileHref(role: UserRole, username: string) {
  if (!username) return "";
  return `/profile/${role}/${username}`;
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [userData, setUserData] = useState<UserData | null>(null);
  const [profileData, setProfileData] = useState<Record<string, any>>({});

  const [profilePreview, setProfilePreview] = useState("");
  const [coverPreview, setCoverPreview] = useState("");

  const profileInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);

      const res = await getMyProfile();

      if (!isMounted) return;

      if (res.status === 401) {
        toast.error("Please sign in first");
        setLoading(false);
        return;
      }

      if (!res.ok || !res.data?.user || !res.data?.role) {
        toast.error(res.data?.message || "Failed to load profile");
        setLoading(false);
        return;
      }

      const payload = res.data as ProfileResponse;
      const mappedUser = mapBackendUser(payload);

      const mergedProfile = {
        ...emptyByRole[mappedUser.role],
        ...(payload.profile ?? {}),
      };

      setUserData(mappedUser);
      setProfileData(mergedProfile);
      setProfilePreview(mergedProfile.profile_image_url ?? "");
      setCoverPreview(mergedProfile.cover_image_url ?? "");

      setLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  function updateUserField(key: keyof UserData, value: string) {
    setUserData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [key]: value,
      };
    });
  }

  function updateProfileField(key: string, value: any) {
    setProfileData((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  async function handleUpload(kind: "profile" | "cover", file: File) {
    const objectUrl = URL.createObjectURL(file);

    if (kind === "profile") {
      setUploadingProfile(true);
      setProfilePreview(objectUrl);
    } else {
      setUploadingCover(true);
      setCoverPreview(objectUrl);
    }

    try {
      const res = await uploadProfileImageFile(file, kind);

      if (!res.ok) {
        throw new Error(res.data?.message || `Failed to upload ${kind} image`);
      }

      const imageUrl = String(res.data?.imageUrl ?? "");

      if (!imageUrl) {
        throw new Error(`No uploaded ${kind} image URL returned`);
      }

      if (kind === "profile") {
        updateProfileField("profile_image_url", imageUrl);
        setProfilePreview(imageUrl);
      } else {
        updateProfileField("cover_image_url", imageUrl);
        setCoverPreview(imageUrl);
      }

      toast.success(
        kind === "profile" ? "Profile photo uploaded" : "Cover photo uploaded",
      );
    } catch (e: any) {
      if (kind === "profile") {
        setProfilePreview(profileData.profile_image_url ?? "");
      } else {
        setCoverPreview(profileData.cover_image_url ?? "");
      }

      toast.error(e?.message || `Failed to upload ${kind} image`);
    } finally {
      URL.revokeObjectURL(objectUrl);

      if (kind === "profile") {
        setUploadingProfile(false);
        if (profileInputRef.current) profileInputRef.current.value = "";
      } else {
        setUploadingCover(false);
        if (coverInputRef.current) coverInputRef.current.value = "";
      }
    }
  }

  function handleRemoveImage(kind: "profile" | "cover") {
    if (kind === "profile") {
      updateProfileField("profile_image_url", "");
      setProfilePreview("");
      if (profileInputRef.current) profileInputRef.current.value = "";
      toast.success("Profile photo removed. Click Save Profile to persist.");
    } else {
      updateProfileField("cover_image_url", "");
      setCoverPreview("");
      if (coverInputRef.current) coverInputRef.current.value = "";
      toast.success("Cover photo removed. Click Save Profile to persist.");
    }
  }

 async function handleSave() {
  if (!userData) return;

  if (!userData.full_name.trim()) {
    toast.error("Name is required");
    return;
  }

  setSaving(true);

  try {
    const userPayload: Record<string, any> = {
      full_name: userData.full_name.trim(),
      username: userData.username.trim(),
      phone: userData.phone.trim(),
    };

    const profilePayload = normalizeProfilePayload(userData.role, profileData);

    const res = await saveMyProfile(userData.role, {
      user: userPayload,
      profile: profilePayload,
    });

    if (!res.ok) {
      toast.error(res.data?.message || "Failed to save profile");
      return;
    }

    if (res.data?.user && res.data?.role) {
      const payload = res.data as ProfileResponse;
      const mappedUser = mapBackendUser(payload);

      const mergedProfile = {
        ...emptyByRole[mappedUser.role],
        ...(payload.profile ?? {}),
      };

      setUserData(mappedUser);
      setProfileData(mergedProfile);
      setProfilePreview(mergedProfile.profile_image_url ?? "");
      setCoverPreview(mergedProfile.cover_image_url ?? "");
    }

    toast.success("Profile saved successfully");
  } finally {
    setSaving(false);
  }
}

  async function handleLogout() {
    try {
      setLoggingOut(true);

      const API_BASE =
        process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") ||
            localStorage.getItem("accessToken") ||
            localStorage.getItem("authToken")
          : null;

      const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const candidates = [
        `${API_BASE.replace(/\/+$/, "")}/api/auth/logout`,
        `${API_BASE.replace(/\/+$/, "")}/api/logout`,
      ];

      for (const url of candidates) {
        try {
          const res = await fetch(url, {
            method: "POST",
            credentials: "include",
            headers,
          });

          if (res.ok) break;
        } catch {}
      }

      localStorage.removeItem("token");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authToken");

      toast.success("Logged out successfully");
      window.location.href = "/login";
    } catch {
      toast.error("Failed to logout");
    } finally {
      setLoggingOut(false);
    }
  }

  const profileImage = useMemo(() => profilePreview || "", [profilePreview]);
  const coverImage = useMemo(() => coverPreview || "", [coverPreview]);

  const displayName = useMemo(() => {
    if (!userData) return "";

    if (userData.role === "customer") {
      return profileData.nickname || userData.full_name;
    }

    if (userData.role === "organizer") {
      return (
        profileData.organizer_name ||
        profileData.company_name ||
        userData.full_name
      );
    }

    if (userData.role === "sessionist") {
      return profileData.display_name || userData.full_name;
    }

    return userData.full_name;
  }, [userData, profileData]);

  const publicProfileHref = useMemo(() => {
    if (!userData?.username) return "";
    return getPublicProfileHref(userData.role, userData.username);
  }, [userData]);

  const dashboardHref =
    userData?.role === "organizer" ? "/dashboard/organizer" : "/dashboard";

  if (loading || !userData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <input
        ref={profileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        title="Upload profile picture"
        aria-label="Upload profile picture"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload("profile", file);
        }}
      />

      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        title="Upload cover image"
        aria-label="Upload cover image"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload("cover", file);
        }}
      />

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              variant="outline"
              className="border-white/10 bg-white/5 text-white hover:bg-white/10"
            >
              <Link href={dashboardHref}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>

            {publicProfileHref ? (
              <Button
                asChild
                variant="outline"
                className="border-white/10 bg-white/5 text-white hover:bg-white/10"
              >
                <Link href={publicProfileHref}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Public Profile
                </Link>
              </Button>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-white text-black hover:bg-white/90"
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save Profile
            </Button>

            <Button
              variant="outline"
              onClick={handleLogout}
              disabled={loggingOut}
              className="border-red-900 bg-red-950/20 text-red-200 hover:bg-red-950/40"
            >
              {loggingOut ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 h-4 w-4" />
              )}
              Logout
            </Button>
          </div>
        </div>

        <Card className="overflow-hidden rounded-[28px] border-white/10 bg-[#111] text-white">
          <CardContent className="p-0">
            <div className="relative h-56 bg-linear-to-r from-white/8 to-white/2">
              {coverImage ? (
                <img
                  src={coverImage}
                  alt="Cover"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm text-white/35">
                  No cover photo yet
                </div>
              )}

              <div className="absolute bottom-4 right-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingCover}
                  className="border-white/10 bg-black/60 text-white hover:bg-black/75"
                >
                  {uploadingCover ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <ImagePlus className="mr-2 h-4 w-4" />
                  )}
                  {coverImage ? "Change Cover" : "Upload Cover"}
                </Button>

                {coverImage ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleRemoveImage("cover")}
                    className="border-red-500/20 bg-red-500/10 text-red-200 hover:bg-red-500/20"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove Cover
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="-mt-16 px-6 pb-6 md:px-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="flex items-end gap-4">
                  <div className="relative">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt="Profile"
                        className="h-28 w-28 rounded-full border-4 border-black object-cover bg-[#0f0f0f]"
                      />
                    ) : (
                      <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-black bg-white/10">
                        <UserCircle2 className="h-16 w-16 text-white/40" />
                      </div>
                    )}

                    <div className="absolute -bottom-1 -right-1 flex gap-2">
                      <button
                        type="button"
                        onClick={() => profileInputRef.current?.click()}
                        disabled={uploadingProfile}
                        className="rounded-full border border-white/10 bg-black/85 p-2 text-white hover:bg-black"
                      >
                        {uploadingProfile ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Camera className="h-4 w-4" />
                        )}
                      </button>

                      {profileImage ? (
                        <button
                          type="button"
                          onClick={() => handleRemoveImage("profile")}
                          className="rounded-full border border-red-500/20 bg-red-500/15 p-2 text-red-200 hover:bg-red-500/25"
                          aria-label="Remove profile picture"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <h1 className="text-3xl font-bold">{displayName}</h1>
                    <p className="mt-1 text-white/60">
                      @{userData.username || "no-username"}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs capitalize text-white/70">
                        {userData.role}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {userData.email_verified
                          ? "Email verified"
                          : "Email not verified"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="rounded-3xl border-white/10 bg-[#111] text-white">
            <CardContent className="space-y-4 p-6">
              <h2 className="text-xl font-semibold">Basic Information</h2>

              <LabeledInput
                label={
                  userData.role === "organizer"
                    ? "Representative Name"
                    : "Full Name"
                }
                value={userData.full_name}
                onChange={(value) => updateUserField("full_name", value)}
              />

              <LabeledInput
                label="Username"
                value={userData.username}
                onChange={(value) => updateUserField("username", value)}
              />

              <LabeledInput
                label="Email"
                value={userData.email}
                onChange={() => {}}
                disabled
              />

              <LabeledInput
                label="Phone"
                value={userData.phone}
                onChange={(value) => updateUserField("phone", value)}
              />

              <LabeledInput
                label="Birthday"
                value={userData.birthday ?? ""}
                onChange={() => {}}
                disabled
              />
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-white/10 bg-[#111] text-white">
            <CardContent className="space-y-4 p-6">
              <h2 className="text-xl font-semibold">Profile Details</h2>

              <RoleFields
                role={userData.role}
                profileData={profileData}
                updateProfileField={updateProfileField}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function RoleFields({
  role,
  profileData,
  updateProfileField,
}: {
  role: UserRole;
  profileData: Record<string, any>;
  updateProfileField: (key: string, value: any) => void;
}) {
  if (role === "customer") {
    return (
      <>
        <LabeledInput
          label="Nickname"
          value={profileData.nickname ?? ""}
          onChange={(value) => updateProfileField("nickname", value)}
        />
        <LabeledTextarea
          label="Bio"
          value={profileData.bio ?? ""}
          onChange={(value) => updateProfileField("bio", value)}
        />
        <LabeledInput
          label="City"
          value={profileData.city ?? ""}
          onChange={(value) => updateProfileField("city", value)}
        />
        <LabeledInput
          label="Barangay"
          value={profileData.barangay ?? ""}
          onChange={(value) => updateProfileField("barangay", value)}
        />
        <LabeledInput
          label="Preferred Genre"
          value={profileData.preferred_genre ?? ""}
          onChange={(value) => updateProfileField("preferred_genre", value)}
        />
        <LabeledInput
          label="Timezone"
          value={profileData.timezone ?? ""}
          onChange={(value) => updateProfileField("timezone", value)}
        />
        <CheckboxField
          label="Receive Email Notifications"
          checked={Boolean(profileData.receive_email_notifications)}
          onChange={(checked) =>
            updateProfileField("receive_email_notifications", checked)
          }
        />
        <CheckboxField
          label="Receive SMS Alerts"
          checked={Boolean(profileData.receive_sms_alerts)}
          onChange={(checked) =>
            updateProfileField("receive_sms_alerts", checked)
          }
        />
      </>
    );
  }

  if (role === "artist") {
    return (
      <>
        <LabeledTextarea
          label="Bio"
          value={profileData.bio ?? ""}
          onChange={(value) => updateProfileField("bio", value)}
        />
        <LabeledInput
          label="Genre"
          value={profileData.genre ?? ""}
          onChange={(value) => updateProfileField("genre", value)}
        />
        <LabeledInput
          label="City"
          value={profileData.city ?? ""}
          onChange={(value) => updateProfileField("city", value)}
        />
        <LabeledInput
          label="Barangay"
          value={profileData.barangay ?? ""}
          onChange={(value) => updateProfileField("barangay", value)}
        />
        <LabeledInput
          label="Talent Fee"
          type="number"
          value={String(profileData.talent_fee ?? "")}
          onChange={(value) => updateProfileField("talent_fee", value)}
        />
        <LabeledInput
          label="Facebook URL"
          value={profileData.facebook_url ?? ""}
          onChange={(value) => updateProfileField("facebook_url", value)}
        />
        <LabeledInput
          label="Instagram URL"
          value={profileData.instagram_url ?? ""}
          onChange={(value) => updateProfileField("instagram_url", value)}
        />
        <LabeledInput
          label="YouTube URL"
          value={profileData.youtube_url ?? ""}
          onChange={(value) => updateProfileField("youtube_url", value)}
        />
        <LabeledInput
          label="Spotify URL"
          value={profileData.spotify_url ?? ""}
          onChange={(value) => updateProfileField("spotify_url", value)}
        />
      </>
    );
  }

  if (role === "sessionist") {
    return (
      <>
        <LabeledInput
          label="Display Name"
          value={profileData.display_name ?? ""}
          onChange={(value) => updateProfileField("display_name", value)}
        />
        <LabeledTextarea
          label="Bio"
          value={profileData.bio ?? ""}
          onChange={(value) => updateProfileField("bio", value)}
        />
        <LabeledInput
          label="Genre"
          value={profileData.genre ?? ""}
          onChange={(value) => updateProfileField("genre", value)}
        />
        <LabeledInput
          label="Instruments"
          value={profileData.instruments ?? ""}
          onChange={(value) => updateProfileField("instruments", value)}
        />
        <LabeledInput
          label="City"
          value={profileData.city ?? ""}
          onChange={(value) => updateProfileField("city", value)}
        />
        <LabeledInput
          label="Barangay"
          value={profileData.barangay ?? ""}
          onChange={(value) => updateProfileField("barangay", value)}
        />
        <LabeledInput
          label="Talent Fee"
          type="number"
          value={String(profileData.talent_fee ?? "")}
          onChange={(value) => updateProfileField("talent_fee", value)}
        />
        <LabeledInput
          label="Experience Years"
          type="number"
          value={String(profileData.experience_years ?? "")}
          onChange={(value) => updateProfileField("experience_years", value)}
        />
        <LabeledInput
          label="Facebook URL"
          value={profileData.facebook_url ?? ""}
          onChange={(value) => updateProfileField("facebook_url", value)}
        />
        <LabeledInput
          label="Instagram URL"
          value={profileData.instagram_url ?? ""}
          onChange={(value) => updateProfileField("instagram_url", value)}
        />
        <LabeledInput
          label="YouTube URL"
          value={profileData.youtube_url ?? ""}
          onChange={(value) => updateProfileField("youtube_url", value)}
        />
      </>
    );
  }

  return (
    <>
      <LabeledInput
        label="Organizer Name"
        value={profileData.organizer_name ?? ""}
        onChange={(value) => updateProfileField("organizer_name", value)}
      />
      <LabeledInput
        label="Company Name"
        value={profileData.company_name ?? ""}
        onChange={(value) => updateProfileField("company_name", value)}
      />
      <LabeledTextarea
        label="Bio"
        value={profileData.bio ?? ""}
        onChange={(value) => updateProfileField("bio", value)}
      />
      <LabeledInput
        label="City"
        value={profileData.city ?? ""}
        onChange={(value) => updateProfileField("city", value)}
      />
      <LabeledInput
        label="Barangay"
        value={profileData.barangay ?? ""}
        onChange={(value) => updateProfileField("barangay", value)}
      />
      <LabeledInput
        label="Street Address"
        value={profileData.street_address ?? ""}
        onChange={(value) => updateProfileField("street_address", value)}
      />
      <LabeledInput
        label="Business Email"
        type="email"
        value={profileData.business_email ?? ""}
        onChange={(value) => updateProfileField("business_email", value)}
      />
      <LabeledInput
        label="Business Phone"
        value={profileData.business_phone ?? ""}
        onChange={(value) => updateProfileField("business_phone", value)}
      />
      <LabeledInput
        label="Facebook URL"
        value={profileData.facebook_url ?? ""}
        onChange={(value) => updateProfileField("facebook_url", value)}
      />
      <LabeledInput
        label="Instagram URL"
        value={profileData.instagram_url ?? ""}
        onChange={(value) => updateProfileField("instagram_url", value)}
      />
      <LabeledInput
        label="Website URL"
        value={profileData.website_url ?? ""}
        onChange={(value) => updateProfileField("website_url", value)}
      />
    </>
  );
}

function LabeledInput({
  label,
  value,
  onChange,
  disabled = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-white/70">{label}</label>
      <Input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="border-white/10 bg-black/30 text-white"
      />
    </div>
  );
}

function LabeledTextarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-white/70">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        rows={4}
        className="w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-white outline-none"
      />
    </div>
  );
}

function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-md border border-white/10 bg-black/30 px-3 py-3 text-sm text-white">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
