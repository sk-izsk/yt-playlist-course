"use client"

import { LogoutOutlined } from "@ant-design/icons"
import { Button, Tooltip } from "antd"
import { logout } from "@/client/logout"

export const LogoutButton = () => (
  <Tooltip title="Log out">
    <Button
      shape="circle"
      type="text"
      aria-label="Log out"
      icon={<LogoutOutlined />}
      style={{ border: "1px solid var(--line)" }}
      onClick={logout}
    />
  </Tooltip>
)
