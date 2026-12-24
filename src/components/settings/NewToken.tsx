"use client"

import { Alert, Button, Input, Space, Typography } from "antd"
import { useState } from "react"
import { useAgentTokens } from "@/client/hooks/useAgentTokens"

interface Props {
  /** The token just created. The server never shows it again. */
  token: string | null
  onToken: (token: string | null) => void
}

export const NewToken = ({ token, onToken }: Props) => {
  const { create } = useAgentTokens()
  const [name, setName] = useState("")

  const add = async () => {
    if (!name.trim() || create.isPending) {
      return
    }
    const res = await create.mutateAsync(name.trim())
    onToken(res.token)
    setName("")
  }

  if (token) {
    return (
      <Alert
        type="success"
        closable
        onClose={() => onToken(null)}
        title="Copy this token now. It won't be shown again."
        description={
          <Typography.Text copyable code>
            {token}
          </Typography.Text>
        }
      />
    )
  }
  return (
    <Space.Compact style={{ width: "100%" }}>
      <Input
        placeholder="Name, e.g. MacBook MCP"
        aria-label="Token name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onPressEnter={add}
      />
      <Button type="primary" onClick={add} disabled={!name.trim()} loading={create.isPending}>
        Create token
      </Button>
    </Space.Compact>
  )
}
