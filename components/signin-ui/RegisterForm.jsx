"use client";

export default function RegisterForm({
  name,
  email,
  password,
  role,
  registrationSegment,
  loading,
  onChangeName,
  onChangeEmail,
  onChangePassword,
  onChangeRole,
  onChangeRegistrationSegment,
  onSubmit,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <input
        className="w-full p-2.5 rounded-xl ring-1 ring-[var(--border)] bg-transparent text-sm"
        placeholder="Nombre (opcional)"
        autoComplete="name"
        value={name}
        onChange={(e) => onChangeName(e.target.value)}
      />
      <input
        className="w-full p-2.5 rounded-xl ring-1 ring-[var(--border)] bg-transparent text-sm"
        placeholder="Correo"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => onChangeEmail(e.target.value)}
        required
      />
      <div className="relative">
        <input
          className="w-full p-2.5 pr-10 rounded-xl ring-1 ring-[var(--border)] bg-transparent text-sm"
          placeholder="Contraseña (mín. 8)"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => onChangePassword(e.target.value)}
          minLength={8}
          required
        />
      </div>

      <p className="text-xs text-[var(--muted)] font-medium">
        Segmento <span className="text-red-600">*</span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChangeRegistrationSegment("INJECTED_PARTS")}
          className={[
            "p-2.5 rounded-xl ring-1 text-sm font-medium transition text-left",
            registrationSegment === "INJECTED_PARTS"
              ? "ring-black bg-[var(--accent)]/50"
              : "ring-[var(--border)] bg-transparent hover:bg-[var(--accent)]/20",
          ].join(" ")}
        >
          Piezas inyectadas
        </button>
        <button
          type="button"
          onClick={() => onChangeRegistrationSegment("CASTING")}
          className={[
            "p-2.5 rounded-xl ring-1 text-sm font-medium transition text-left",
            registrationSegment === "CASTING"
              ? "ring-black bg-[var(--accent)]/50"
              : "ring-[var(--border)] bg-transparent hover:bg-[var(--accent)]/20",
          ].join(" ")}
        >
          Casting
        </button>
      </div>

      <select
        className="w-full p-2.5 rounded-xl ring-1 ring-[var(--border)] bg-transparent text-sm"
        value={role}
        onChange={(e) => onChangeRole(e.target.value)}
      >
        <option value="COMPRADOR">Comprador</option>
        <option value="PROVEEDOR_EXTERNO">Proveedor Externo</option>
        <option value="EXPOSITOR">Expositor</option>
      </select>

      <button
        disabled={loading}
        className="w-full p-2.5 rounded-xl bg-black text-white font-semibold text-sm"
      >
        {loading ? "Creando..." : "Crear cuenta"}
      </button>

      <p className="text-xs text-[var(--muted)] mt-1">
        Te enviaremos un correo de verificación al registrarte.
      </p>
    </form>
  );
}
