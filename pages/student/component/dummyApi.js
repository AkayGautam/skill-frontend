// /pages/student/component/dummyApi.js
export const USE_DUMMY_API = false;
 
const dummyResponses = {
  me: { id: 1, name: "Demo Student", email: "student@example.com" },
 
  purchases: {
    purchases: [ 
    ],
  },
 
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
          return { lesson, courseId: course.id, course };
        }
      }
    }
  }
  return null;
};

const hasCompletedPurchaseFor = ({ userId = 1, videoId = null, courseId = null } = {}) => {
  const purchases = dummyResponses.purchases?.purchases || []; 
  if (videoId) {
    if (purchases.some((p) => String(p.video_id) === String(videoId) && String(p.status) === "completed")) return true;
  } 
  if (courseId) {
    if (purchases.some((p) => String(p.course_id) === String(courseId) && String(p.status) === "completed")) return true;
  }
  return false;
};
 
export const fetchDummy = async (path) => { 
  await new Promise((r) => setTimeout(r, 180));
 
  if (path.includes("/api/auth/me")) {
    return { ok: true, json: async () => dummyResponses.me };
  }
 
  if (path.includes("/api/users/purchases")) {
    return { ok: true, json: async () => dummyResponses.purchases };
  }
 
  if (path.includes("/api/public/courses")) {
    return { ok: true, json: async () => dummyResponses.courses };
  }
 
  if (path.includes("/api/videos/") && path.includes("/access")) { 
    const match = path.match(/\/api\/videos\/([^/]+)\/access/);
    const videoId = match ? match[1] : null;
    if (!videoId) return { ok: false, json: async () => ({ allowed: false }) };

    const found = findLessonByVideoId(videoId);
    if (!found) {
      return { ok: false, json: async () => ({ allowed: false, error: "Video not found" }) };
    }
    const { lesson, courseId } = found;
 
    if (Number(lesson.is_preview) === 1) {
      return { ok: true, json: async () => ({ allowed: true, video_url: lesson.video_url, video: lesson }) };
    }

     const allowed = hasCompletedPurchaseFor({ videoId, courseId });
    if (allowed) {
      return { ok: true, json: async () => ({ allowed: true, video_url: lesson.video_url, video: lesson }) };
    }
 
    return { ok: true, json: async () => ({ allowed: false, message: "Purchase required" }) };
  }

   if (path.includes("/api/videos/") && path.includes("/purchase")) {
    const match = path.match(/\/api\/videos\/([^/]+)\/purchase/);
    const videoId = match ? match[1] : null;
    if (!videoId) return { ok: false, json: async () => ({ success: false, error: "Invalid video id" }) };

    const found = findLessonByVideoId(videoId);
    if (!found) {
      return { ok: false, json: async () => ({ success: false, error: "Video not found" }) };
    }
    const { lesson, courseId } = found;
 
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
 
    if (!dummyResponses.purchases) dummyResponses.purchases = { purchases: [] };
    dummyResponses.purchases.purchases.unshift(newPurchase);
 
    return { ok: true, json: async () => ({ success: true, purchaseId: newPurchase.id, purchase: newPurchase }) };

  }
 
  return { ok: false, json: async () => ({}) };
};
