// /pages/student/component/dummyApi.js
export const USE_DUMMY_API = false;

/**
 * In-memory demo data. This file intentionally mutates dummyResponses.purchases
 * when a purchase endpoint is called, so the UI immediately observes "completed" purchases.
 */

const dummyResponses = {
  me: { id: 1, name: "Demo Student", email: "student@example.com" },

  // purchases: start with one completed purchase for demo (you can remove)
  purchases: {
    purchases: [
      // example pre-existing purchase (course-level)
      // { id: 1, user_id: 1, course_id: "course-demo-1-1", video_id: null, status: "completed", purchased_at: "2025-01-01T00:00:00Z" },
    ],
  },

  // courses with sections/lessons (lessons' id is used as video_id in this dummy)
  courses: {
    courses: [
      {
        id: "course-demo-1-1",
        slug: "demo-course",
        title: "Demo Course",
        sections: [
          {
            id: "sec1",
            title: "Lesson 1: Introduction",
            lessons: [
              { id: "s1-1", title: "Overview & Setup", duration: "10:23", video_url: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", is_preview: 1 },
              { id: "s1-2", title: "Project Overview", duration: "07:23", video_url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4", is_preview: 0 },
            ],
          },
          {
            id: "sec2",
            title: "Lesson 2: Core Concepts",
            lessons: [
              { id: "s2-1", title: "State & Props", duration: "12:30", video_url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", is_preview: 0 },
              { id: "s2-2", title: "Hooks Deep Dive", duration: "15:30", video_url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4", is_preview: 0 },
            ],
          },
        ],
      },
    ],
  },
};

/* Helpers */
const findLessonByVideoId = (videoId) => {
  const courses = dummyResponses.courses?.courses || [];
  for (const course of courses) {
    for (const sec of course.sections || []) {
      for (const lesson of sec.lessons || []) {
        if (String(lesson.id) === String(videoId)) {
          // attach course id so purchase creation can reference it
          return { lesson, courseId: course.id, course };
        }
      }
    }
  }
  return null;
};

const hasCompletedPurchaseFor = ({ userId = 1, videoId = null, courseId = null } = {}) => {
  const purchases = dummyResponses.purchases?.purchases || [];
  // check exact video purchase
  if (videoId) {
    if (purchases.some((p) => String(p.video_id) === String(videoId) && String(p.status) === "completed")) return true;
  }
  // check course-level purchase
  if (courseId) {
    if (purchases.some((p) => String(p.course_id) === String(courseId) && String(p.status) === "completed")) return true;
  }
  return false;
};

/* Main dummy fetch function */
export const fetchDummy = async (path) => {
  // simulate tiny latency
  await new Promise((r) => setTimeout(r, 180));

  // GET current user
  if (path.includes("/api/auth/me")) {
    return { ok: true, json: async () => dummyResponses.me };
  }

  // GET purchases for user
  if (path.includes("/api/users/purchases")) {
    return { ok: true, json: async () => dummyResponses.purchases };
  }

  // GET public courses
  if (path.includes("/api/public/courses")) {
    return { ok: true, json: async () => dummyResponses.courses };
  }

  // GET video access: /api/videos/:id/access
  if (path.includes("/api/videos/") && path.includes("/access")) {
    // extract id (works with full url or relative)
    const match = path.match(/\/api\/videos\/([^/]+)\/access/);
    const videoId = match ? match[1] : null;
    if (!videoId) return { ok: false, json: async () => ({ allowed: false }) };

    const found = findLessonByVideoId(videoId);
    if (!found) {
      return { ok: false, json: async () => ({ allowed: false, error: "Video not found" }) };
    }
    const { lesson, courseId } = found;

    // If lesson explicitly set as preview, allow
    if (Number(lesson.is_preview) === 1) {
      return { ok: true, json: async () => ({ allowed: true, video_url: lesson.video_url, video: lesson }) };
    }

    // If there is a completed purchase (video-level or course-level), allow
    const allowed = hasCompletedPurchaseFor({ videoId, courseId });
    if (allowed) {
      return { ok: true, json: async () => ({ allowed: true, video_url: lesson.video_url, video: lesson }) };
    }

    // not allowed
    return { ok: true, json: async () => ({ allowed: false, message: "Purchase required" }) };
  }

  // POST purchase: /api/videos/:id/purchase
  // (we don't receive method in this simple wrapper, so treat any path with /purchase as a purchase action)
  if (path.includes("/api/videos/") && path.includes("/purchase")) {
    const match = path.match(/\/api\/videos\/([^/]+)\/purchase/);
    const videoId = match ? match[1] : null;
    if (!videoId) return { ok: false, json: async () => ({ success: false, error: "Invalid video id" }) };

    const found = findLessonByVideoId(videoId);
    if (!found) {
      return { ok: false, json: async () => ({ success: false, error: "Video not found" }) };
    }
    const { lesson, courseId } = found;

    // Create a completed purchase (course-level) in-memory
    const newPurchase = {
      id: Date.now(),
      user_id: dummyResponses.me.id,
      course_id: courseId,
      video_id: videoId,
      amount: 0,
      currency: "INR",
      payment_provider: "dummy",
      payment_reference: `dummy-${Date.now()}`,
      status: "completed",
      purchased_at: new Date().toISOString(),
    };

    console.log("Created dummy purchase", newPurchase);

    // push into purchases array (mutates in-memory state)
    if (!dummyResponses.purchases) dummyResponses.purchases = { purchases: [] };
    dummyResponses.purchases.purchases.unshift(newPurchase);

    // Return success — client will then call /access and get allowed:true
    return { ok: true, json: async () => ({ success: true, purchaseId: newPurchase.id, purchase: newPurchase }) };

  }

  // default: not handled
  return { ok: false, json: async () => ({}) };
};
