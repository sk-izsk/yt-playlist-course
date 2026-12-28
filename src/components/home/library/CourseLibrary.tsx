"use client"

import { Empty, Skeleton } from "antd"
import { useEffect, useMemo, useState } from "react"
import { useCourses } from "@/client/hooks/useCourses"
import { useDebouncedValue } from "@/client/hooks/useDebouncedValue"
import { filterCourses } from "@/client/lib/library"
import { usePrefs } from "@/client/store/prefs"
import { useSelection } from "@/client/store/selection"
import { SectionHeading } from "../../common/SectionHeading"
import { CourseCard } from "./CourseCard"
import { CourseListRow } from "./CourseListRow"
import { LibraryToolbar } from "./LibraryToolbar"
import { SelectionBar } from "./SelectionBar"
import { SortableLibrary } from "./SortableLibrary"
import { LibrarySaveGate } from "./LibrarySaveGate"
import styles from "./library.module.css"

export const CourseLibrary = () => {
  const { data = [], isLoading } = useCourses()
  const view = usePrefs((s) => s.view)
  const selecting = useSelection((s) => s.active)
  const stopSelecting = useSelection((s) => s.stop)
  const [search, setSearch] = useState("")
  const query = useDebouncedValue(search, 250)

  useEffect(() => stopSelecting, [stopSelecting]) // leave select mode when navigating away

  const visible = useMemo(() => filterCourses(data, query), [data, query])
  // Reordering a filtered subset would scramble hidden courses; dragging also pauses while selecting.
  const dragDisabled = Boolean(query.trim()) || selecting

  return (
    <section className={`container ${styles.library}`}>
      <LibrarySaveGate>
        <SectionHeading title="Your lines" id="courses">
          Every course is a line. Pick one up where you left off.
        </SectionHeading>
        {isLoading ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : !data.length ? (
          <Empty description="No courses yet. Paste a YouTube link above." />
        ) : (
          <>
            <LibraryToolbar search={search} onSearch={setSearch} shown={visible.length} total={data.length} />
            {selecting && <SelectionBar visible={visible} />}
            {!visible.length && <Empty description={`No course matches "${query}"`} />}
            <SortableLibrary
              courses={visible}
              view={view}
              item={view === "grid" ? CourseCard : CourseListRow}
              disabled={dragDisabled}
            />
          </>
        )}
      </LibrarySaveGate>
    </section>
  )
}
