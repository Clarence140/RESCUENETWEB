"use client";

import { useId, useState } from "react";
import { Icon } from "../../icons";

export function PasswordField() {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="admin-password-field">
      <label htmlFor={id}>Password</label>
      <div className="admin-password-control">
        <input id={id} type={visible ? "text" : "password"} name="password" autoComplete="current-password" required maxLength={256} />
        <button type="button" aria-controls={id} aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
          <Icon name={visible ? "eyeOff" : "eye"} size={19} />
        </button>
      </div>
    </div>
  );
}
