import { AlertCircle, Building2, Home, Landmark, Mail, Map, MapPin, MessageSquare, Phone, Smartphone, User, Hash } from 'lucide-react';
import { STATES } from '../../utils/checkoutValidation.js';

function Field({ id, label, required, error, icon: Icon, hint, children, wide }) {
  return (
    <div className={'fld' + (wide ? ' fld--wide' : '') + (error ? ' has-error' : '')}>
      <label htmlFor={id}>{label}{required ? <span className="req" aria-hidden="true"> *</span> : <span className="opt"> (optional)</span>}</label>
      <div className="fld__box">{Icon && <Icon size={18} aria-hidden="true" />}{children}</div>
      {hint && !error && <p className="fld__hint">{hint}</p>}
      {error && <p className="fld__err" id={`${id}-err`} role="alert"><AlertCircle size={14} aria-hidden="true" /> {error}</p>}
    </div>
  );
}

export default function ShippingForm({ values, errors, onChange, onBlur, setRef }) {
  const p = (name, extra = {}) => ({
    id: `f-${name}`, name, value: values[name], ref: (el) => setRef(name, el),
    onChange: (e) => onChange(name, e.target.value), onBlur: () => onBlur(name),
    'aria-invalid': errors[name] ? 'true' : undefined, 'aria-describedby': errors[name] ? `f-${name}-err` : undefined, ...extra
  });
  const f = (name, label, icon, o = {}) => (
    <Field id={`f-${name}`} label={label} icon={icon} required={o.required} error={errors[name]} hint={o.hint} wide={o.wide}>
      <input {...p(name, { type: o.type || 'text', inputMode: o.inputMode, autoComplete: o.auto, maxLength: o.max, placeholder: o.ph })} />
    </Field>
  );
  return (
    <>
      <fieldset className="card">
        <legend><span>1</span> Contact information</legend>
        <div className="fgrid">
          {f('name', 'Full name', User, { required: true, auto: 'name', wide: true, ph: 'As it should appear on the parcel' })}
          {f('mobile', 'Mobile number', Smartphone, { required: true, type: 'tel', inputMode: 'tel', auto: 'tel', max: 16, ph: '98765 43210' })}
          {f('altMobile', 'Alternate mobile', Phone, { type: 'tel', inputMode: 'tel', auto: 'off', max: 16 })}
          {f('email', 'Email address', Mail, { type: 'email', inputMode: 'email', auto: 'email', wide: true, ph: 'name@example.com' })}
        </div>
      </fieldset>
      <fieldset className="card">
        <legend><span>2</span> Shipping address</legend>
        <div className="fgrid">
          {f('house', 'House / Flat number', Home, { required: true, auto: 'address-line1' })}
          {f('street', 'Street / Area', MapPin, { required: true, auto: 'address-line2' })}
          {f('landmark', 'Landmark', Landmark, { wide: true, ph: 'Near temple, school, shop…' })}
          {f('city', 'City', Building2, { required: true, auto: 'address-level2' })}
          <Field id="f-state" label="State / Union Territory" icon={Map} required error={errors.state}>
            <select {...p('state', { autoComplete: 'address-level1' })}><option value="">Select state</option>{STATES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          </Field>
          {f('pin', 'PIN code', Hash, { required: true, inputMode: 'numeric', auto: 'postal-code', max: 6, hint: '6 digits' })}
        </div>
      </fieldset>
      <fieldset className="card">
        <legend><span>3</span> Order instructions</legend>
        <Field id="f-instructions" label="Anything we should know?" icon={MessageSquare} error={errors.instructions} wide>
          <textarea {...p('instructions', { rows: 3, maxLength: 320, placeholder: 'Delivery timing, gift note, etc.' })} />
        </Field>
      </fieldset>
    </>
  );
}
