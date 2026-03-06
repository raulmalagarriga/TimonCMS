"use client";

interface BilingualInputProps {
  label: string;
  value: { en: string; es: string };
  onChange: (value: { en: string; es: string }) => void;
  multiline?: boolean;
  type?: "text" | "url";
  placeholder?: { en?: string; es?: string };
}

export default function BilingualInput({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  placeholder,
}: BilingualInputProps) {
  const inputClasses =
    "w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <span className="mb-1 block text-xs font-medium uppercase text-gray-400">
            EN
          </span>
          {multiline ? (
            <textarea
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              placeholder={placeholder?.en}
              rows={3}
              className={inputClasses}
            />
          ) : (
            <input
              type={type}
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              placeholder={placeholder?.en}
              className={inputClasses}
            />
          )}
        </div>
        <div>
          <span className="mb-1 block text-xs font-medium uppercase text-gray-400">
            ES
          </span>
          {multiline ? (
            <textarea
              value={value.es}
              onChange={(e) => onChange({ ...value, es: e.target.value })}
              placeholder={placeholder?.es}
              rows={3}
              className={inputClasses}
            />
          ) : (
            <input
              type={type}
              value={value.es}
              onChange={(e) => onChange({ ...value, es: e.target.value })}
              placeholder={placeholder?.es}
              className={inputClasses}
            />
          )}
        </div>
      </div>
    </div>
  );
}
