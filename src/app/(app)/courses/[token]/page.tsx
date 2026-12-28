"use client"

import { Result, Skeleton } from "antd"
import { use } from "react"
import { useCourse } from "@/client/hooks/useCourse"
import { useCourses } from "@/client/hooks/useCourses"
import { Crumbs } from "@/components/common/Crumbs"
import { CourseHeader } from "@/components/course/CourseHeader"
import { CourseProgress } from "@/components/course/CourseProgress"
import { CourseUpdateBanner } from "@/components/course/CourseUpdateBanner"
import { DayPlan } from "@/components/course/DayPlan"
import styles from "@/components/course/course.module.css"
import { routeStyle } from "@/shared/lines"

const CoursePage = ({ params }: PageProps<"/courses/[token]">) => {
  const { token } = use(params)
  const { data: course, isLoading, error } = useCourse(token)
  const { data: courses } = useCourses()
  // The library already knows the header, so it shows at once and the card you opened can grow into it.
  const summary = course ?? (isLoading ? courses?.find((c) => c.token === token) : undefined)

  if (!summary) {
    return (
      <div className={`container ${styles.page}`}>
        {isLoading && <Skeleton active paragraph={{ rows: 8 }} />}
        {error && <Result status="404" title="Course not found" subTitle={token} />}
      </div>
    )
  }
  return (
    // Keyed: moving to another course starts at that course's own today.
    <div key={token} className={`container ${styles.page}`} style={routeStyle(summary.line)}>
      <Crumbs items={[{ label: "Courses", href: "/#courses" }, { label: summary.title }]} />
      {course && <CourseUpdateBanner course={course} />}
      <CourseHeader course={summary} lessons={course?.lessons} />
      {course ? (
        <>
          <DayPlan course={course} />
          <CourseProgress course={course} />
        </>
      ) : (
        <Skeleton active paragraph={{ rows: 6 }} />
      )}
    </div>
  )
}

export default CoursePage
