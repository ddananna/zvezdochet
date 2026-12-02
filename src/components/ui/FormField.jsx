import { useId } from 'react';

export function FormField({ label, error, hint, children, render }) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const control = render
    ? render({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })
    : children;

  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      {label && <label className="field__label" htmlFor={id}>{label}</label>}
      {control}
      {error ? <span id={`${id}-error`} className="field__error">{error}</span>
        : hint && <span id={`${id}-hint`} className="field__hint">{hint}</span>}
    </div>
  );
}

export function TextInput({ label, error, hint, ...props }) {
  return <FormField label={label} error={error} hint={hint} render={(a) => <input className="input" {...a} {...props} />} />;
}

export function SelectInput({ label, error, hint, options, placeholder, ...props }) {
  return (
    <FormField label={label} error={error} hint={hint} render={(a) => (
      <select className="input select" {...a} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    )} />
  );
}

export function TextArea({ label, error, hint, ...props }) {
  return <FormField label={label} error={error} hint={hint} render={(a) => <textarea className="input textarea" {...a} {...props} />} />;
}
