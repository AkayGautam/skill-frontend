// static/pages/student/[courseId].jsx
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import VideoPlayer from './component/VideoPlayer';
import { apiGet } from './component/apiClient';

export default function StudentCoursePage() {
  const router = useRouter();
  const { courseId } = router.query;

  const [course, setCourse] = useState(null);
  const [accessMap, setAccessMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        // fetch course (public)
        const courseRes = await apiGet(`/api/public/courses/${courseId}`);
        const courseJson = await (courseRes.json ? courseRes.json() : courseRes.json());
        // dummyApi returns { courses: [...] } vs real returns { course: {...} }
        let courseObj = null;
        if (courseJson.course) {
          courseObj = courseJson.course;
          // ensure sections -> lessons shape (if your real DB has flat lessons, adapt)
          if (!courseObj.sections && courseObj.lessons) {
            courseObj.sections = [{ id: 'all', title: 'All lessons', lessons: courseObj.lessons }];
          }
        } else if (courseJson.courses) {
          // dummy shape uses courses array
          courseObj = courseJson.courses.find((c) => String(c.id) === String(courseId) || c.slug === courseId) || courseJson.courses[0];
        } else {
          courseObj = null;
        }
        if (!cancelled) setCourse(courseObj);

        // fetch user access-map
        const aRes = await apiGet('/api/users/access-map');
        const aJson = await (aRes.json ? aRes.json() : aRes.json());
        if (!cancelled) setAccessMap(aJson.access || {});
      } catch (err) {
        console.error('Load course error', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => (cancelled = true);
  }, [courseId]);

  if (loading) return <div>Loading course…</div>;
  if (!course) return <div>Course not found</div>;

  const hasCourseAccess = !!accessMap[String(course.id)];

  return (
    <div style={{ padding: 20 }}>
      <h1 style={{ marginBottom: 8 }}>{course.title}</h1>
      {!hasCourseAccess && (
        <div style={{ color: 'crimson', marginBottom: 12 }}>
          You do not have access to all course videos. Individual video purchases may be available.
        </div>
      )}

      {course.sections?.map((section) => (
        <div key={section.id} style={{ marginBottom: 18 }}>
          <h3 style={{ marginBottom: 8 }}>{section.title}</h3>
          <div>
            {section.lessons?.map((lesson) => (
              <div key={lesson.id} style={{ padding: 10, borderBottom: '1px solid #eee' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{lesson.title}</div>
                    <div style={{ fontSize: 12, color: '#666' }}>{lesson.duration ?? lesson.duration}</div>
                  </div>
                  <div>
                    <button
                      onClick={() => setSelectedVideo(lesson.id)}
                      style={{ marginRight: 8 }}
                    >
                      Open
                    </button>
                    {/* Quick preview: if you have preview flag in lesson, you could show small icon */}
                  </div>
                </div>

                {/* When selected, render VideoPlayer */}
                {selectedVideo === lesson.id && (
                  <div style={{ marginTop: 12 }}>
                    {/* videoId mapping: lesson may include video_id or the lesson id itself is used by dummy */}
                    <VideoPlayer courseId={course.id} videoId={lesson.video_id ?? lesson.id} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
