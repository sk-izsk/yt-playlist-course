"use client"

import { Result, Skeleton } from "antd"
import { use } from "react"
import { useCourse } from "@/client/hooks/useCourse"
import { CourseProgress } from "@/components/course/CourseProgress"
import { CourseUpdateBanner } from "@/components/course/CourseUpdateBanner"
import { DayPlan } from "@/components/course/DayPlan"
import { routeStyle } from "@/shared/lines"

const CoursePage = ({ params }: PageProps<"/courses/[token]">) => {
  const { token } = use(params)
  const { data: course, isLoading, error } = useCourse(token)

  if (!course) {
    return (
      <div className="container">
        {isLoading && <Skeleton active paragraph={{ rows: 8 }} style={{ paddingBlock: 40 }} />}
        {error && <Result status="404" title="Course not found" subTitle={token} />}
      </div>
    )
  }
  return (
    // Keyed: moving to another course from the sidebar starts at that course's own today.
    <div key={course.token} style={routeStyle(course.line)}>
      <CourseUpdateBanner course={course} />
      <DayPlan course={course} />
      <CourseProgress course={course} />
    </div>
  )
}

export default CoursePage
