import { useEffect, useRef } from "react";
import { backendUrl } from "../App";

export const useLiveSync = (handlers, onFocusRefresh) => {
  const handlersRef = useRef(handlers);
  const focusRef = useRef(onFocusRefresh);
  handlersRef.current = handlers;
  focusRef.current = onFocusRefresh;

  useEffect(() => {
    const source = new EventSource(`${backendUrl}/api/events`);
    source.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const fn = handlersRef.current?.[msg.type];
        if (typeof fn === "function") {
          fn(msg.payload);
        }
      } catch {
        // ignore ping
      }
    };

    const handleFocus = () => {
      if (typeof focusRef.current === "function") {
        focusRef.current();
      }
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      source.close();
      window.removeEventListener("focus", handleFocus);
    };
  }, []);
};
