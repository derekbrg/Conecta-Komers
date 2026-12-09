import { useEffect, useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { Button } from "./Button";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id: {
          initialize: (config: unknown) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.5 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.4 13.2 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.7-.2-3.4-.5-5H24v9.5h12.6c-.5 2.8-2.1 5.2-4.5 6.8l7.1 5.5c4.2-3.9 6.3-9.6 6.3-16.8z"
      />
      <path
        fill="#FBBC05"
        d="M10.4 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.8-6.1C.9 16.7 0 20.2 0 24s.9 7.3 2.6 10.8l7.8-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.2 0 11.4-2.1 15.2-5.6l-7.1-5.5c-2 1.4-4.6 2.2-8.1 2.2-6.3 0-11.6-3.7-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}

export function GoogleAuthButton({
  rol,
}: {
  rol?: "cliente" | "trabajador";
}) {
  const { loginWithGoogle } = useAuth();
  const initialized = useRef(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!CLIENT_ID) return;

    function init() {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async (response: { credential: string }) => {
          try {
            await loginWithGoogle(response.credential, rol);
          } catch {
            setMessage("No se pudo iniciar sesión con Google.");
          }
        },
      });
      initialized.current = true;
      setReady(true);
    }

    if (document.getElementById("gsi-script")) {
      init();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.id = "gsi-script";
    script.onload = init;
    document.head.appendChild(script);
  }, [loginWithGoogle, rol]);

  function handleClick() {
    setMessage("");
    if (!CLIENT_ID) {
      setMessage("Google aún no está configurado (falta VITE_GOOGLE_CLIENT_ID).");
      return;
    }
    if (!ready || !initialized.current) {
      setMessage("Google está cargando. Intenta de nuevo en un momento.");
      return;
    }
    window.google?.accounts?.id.prompt();
  }

  return (
    <div className="mt-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-meta text-ink-2">o</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <Button
        type="button"
        variant="secondary"
        onClick={handleClick}
        className="w-full"
      >
        <GoogleIcon />
        Continuar con Google
      </Button>
      {message ? (
        <p role="status" className="mt-2 text-meta text-ink-2">
          {message}
        </p>
      ) : null}
    </div>
  );
}
