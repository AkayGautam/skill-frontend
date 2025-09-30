// pages/admin/lessons/create.jsx
import React from "react";
import DashboardLayout from "../DashboardLayout";
import LessonForm from "../component/LessonForm";

export default function CreateLessonPage() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <LessonForm />
      </div>
    </DashboardLayout>
  );
}
