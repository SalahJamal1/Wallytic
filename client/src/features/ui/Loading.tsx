type Props = {
  /** Text under the spinner. Also used as the accessible label. */
  label?: string;
  /** Cover the whole viewport (default) or render inline inside a container. */
  fullscreen?: boolean;
  /** Spinner diameter in px. */
  size?: number;
};

export default function Loading({
  label = "Loading",
  fullscreen = true,
  size = 64,
}: Props) {
  return (
    <div
      className={`loader${fullscreen ? " loader--fullscreen" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div
        className="loader__spinner"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <span className="loader__ring" />
        <span className="loader__ring loader__ring--inner" />
        <span className="loader__core">
          <svg viewBox="0 0 24 24" width="40%" height="40%">
            <path
              d="M3 7.5A2.5 2.5 0 0 1 5.5 5h11A2.5 2.5 0 0 1 19 7.5V9h.5A1.5 1.5 0 0 1 21 10.5v5a1.5 1.5 0 0 1-1.5 1.5H19v.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 3 16.5v-9Zm13 5.5a1 1 0 1 0 2 0 1 1 0 0 0-2 0Z"
              fill="currentColor"
            />
          </svg>
        </span>
      </div>

      <p className="loader__label" aria-hidden="true">
        {label}
        <span className="loader__dots">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </p>
    </div>
  );
}
