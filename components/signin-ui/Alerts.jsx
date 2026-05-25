"use client";

export default function Alerts({ okMsg, err }) {
  return (
    <>
      {!!okMsg && (
        <p
          role="status"
          aria-live="polite"
          className="mb-3 text-sm rounded-md bg-green-50 border border-green-200 text-green-800 px-3 py-2"
        >
          {okMsg}
        </p>
      )}
      {!!err && (
        <p
          role="alert"
          aria-live="assertive"
          className="mb-3 text-sm rounded-md bg-red-50 border border-red-200 text-red-800 px-3 py-2"
        >
          {err}
        </p>
      )}
    </>
  );
}
