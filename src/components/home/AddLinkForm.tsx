"use client"

import { App, Button, Input } from "antd"
import { useState } from "react"
import { useBulkAdd } from "@/client/hooks/useBulkCourses"
import { extractLinks, nonLinkLines } from "@/shared/links"
import { useSession } from "@/client/hooks/useSession"
import { Tape } from "../tape/Tape"
import styles from "./home.module.css"

const scrollToLibrary = () => document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" })

/** Paste one link or a whole list, one per line: every link becomes a course. The tape records while it works. */
export const AddLinkForm = () => {
  const { canEdit } = useSession() // visitors read only
  const [text, setText] = useState("")
  const add = useBulkAdd()
  const { message } = App.useApp()
  const links = extractLinks(text)

  const submit = () => {
    if (!links.length) {
      if (text.trim()) {
        message.warning("No YouTube links found in that text")
      }
      return
    }
    const junk = nonLinkLines(text).length
    if (junk) {
      message.info(`Skipping ${junk} line${junk > 1 ? "s" : ""} that aren't YouTube links`)
    }
    add.mutate(links, {
      onSuccess: () => {
        setText("")
        scrollToLibrary() // stay on this page; the new tapes show their transcript progress
      },
    })
  }

  const label = add.isPending ? "Recording…" : links.length > 1 ? `Add ${links.length} courses` : "Add course"

  if (!canEdit) {
    return null
  }
  return (
    <section className="container">
      <div className={styles.addCard} id="add">
        <Tape
          line={3}
          spine="New tape"
          label={links.length > 1 ? `${links.length} courses` : ""}
          spinning={add.isPending}
        />
        <form
          className={styles.addForm}
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <h2>Add a course</h2>
          <p>Paste a YouTube video or playlist. To add several, put one link on each line.</p>
          <Input.TextArea
            autoSize={{ minRows: 3, maxRows: 10 }}
            aria-label="YouTube links"
            placeholder="https://youtube.com/playlist?list=…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              // One link is the usual case: Enter adds it, like the single-line field did.
              if (e.key === "Enter" && !e.shiftKey && links.length === 1 && !text.includes("\n")) {
                e.preventDefault()
                submit()
              }
            }}
            disabled={add.isPending}
          />
          <Button type="primary" size="large" htmlType="submit" loading={add.isPending}>
            {label}
          </Button>
        </form>
      </div>
    </section>
  )
}
