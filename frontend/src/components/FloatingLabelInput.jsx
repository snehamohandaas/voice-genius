/**
 * Text input with a label that floats above the field once it has content.
 *
 * Extracted because the same 20-line block was repeated for every field on the
 * contact form.
 */
export default function FloatingLabelInput({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  pattern,
}) {
  return (
    <div className="relative z-0 w-full mb-1 group">
      <input
        type={type}
        name={name}
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        pattern={pattern}
        placeholder=" "
        className="block py-1.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-blue-500 peer"
      />
      <label
        htmlFor={id}
        className="peer-focus:font-medium absolute text-sm text-gray-500 duration-300 transform -translate-y-7 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-7"
      >
        {label}
      </label>
    </div>
  );
}
