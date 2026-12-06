import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { getErrorMessage } from '../services/api';

const EMPTY_FORM = { sku: '', name: '', category: '', price: '', quantity: '0', reorderLevel: '10', unit: 'pcs' };

// ---- Client-side validation -------------------------------------------
// Returns an object like { sku: 'SKU is required' }. Empty object = valid.
const validate = (v) => {
  const errors = {};
  if (!v.sku.trim()) errors.sku = 'SKU is required';
  if (!v.name.trim()) errors.name = 'Product name is required';
  if (!v.category.trim()) errors.category = 'Category is required';
  if (!v.unit.trim()) errors.unit = 'Unit is required (e.g. pcs, box)';

  if (v.price === '') errors.price = 'Price is required';
  else if (Number.isNaN(Number(v.price))) errors.price = 'Price must be a number';
  else if (Number(v.price) < 0) errors.price = 'Price cannot be negative';

  [
    ['quantity', 'Quantity'],
    ['reorderLevel', 'Reorder level'],
  ].forEach(([key, label]) => {
    if (v[key] === '') errors[key] = `${label} is required`;
    else if (Number.isNaN(Number(v[key]))) errors[key] = `${label} must be a number`;
    else if (Number(v[key]) < 0) errors[key] = `${label} cannot be negative`;
    else if (!Number.isInteger(Number(v[key]))) errors[key] = `${label} must be a whole number`;
  });
  return errors;
};

const inputClass = (hasError) => `field ${hasError ? 'field-error' : ''}`;

// Small presentational helper: label + input + inline error message.
function Field({ label, htmlFor, error, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs font-medium text-brick" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// Props:
//   isOpen     - show/hide the modal
//   product    - product being edited, or null when adding a new one
//   categories - existing category names (used as suggestions)
//   onClose    - called to close the modal
//   onSubmit   - async (payload) => void ; should throw if the API call fails
export default function ProductFormModal({ isOpen, product, categories = [], onClose, onSubmit }) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEdit = Boolean(product);

  // Reset the form each time the modal opens (empty for Add, pre-filled for Edit).
  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setServerError('');
    setValues(
      product
        ? {
            sku: product.sku,
            name: product.name,
            category: product.category,
            price: String(product.price),
            quantity: String(product.quantity),
            reorderLevel: String(product.reorderLevel),
            unit: product.unit,
          }
        : EMPTY_FORM
    );
  }, [isOpen, product]);

  // Close on Escape key.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined })); // clear that field's error while typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return; // stop: show inline errors

    setSubmitting(true);
    setServerError('');
    try {
      await onSubmit({
        sku: values.sku.trim(),
        name: values.name.trim(),
        category: values.category.trim(),
        price: Number(values.price),
        quantity: Number(values.quantity),
        reorderLevel: Number(values.reorderLevel),
        unit: values.unit.trim(),
      });
    } catch (err) {
      // e.g. duplicate SKU (400) from the API
      setServerError(getErrorMessage(err));
      const fieldErrors = err.response && err.response.data && err.response.data.errors;
      if (fieldErrors) setErrors(fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/60 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="w-full max-w-lg border-t-4 border-charcoal bg-paper shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-rule px-5 py-4">
          <h2 id="product-form-title" className="font-display text-3xl font-semibold">
            {isEdit ? 'Edit product' : 'Add product'}
          </h2>
          <button onClick={onClose} aria-label="Close" className="p-1 text-steel hover:bg-floor">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-5 py-5">
          {serverError && (
            <div className="border-l-4 border-brick bg-brick/10 px-3 py-2 text-sm font-medium text-brick">
              {serverError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SKU" htmlFor="sku" error={errors.sku}>
              <input id="sku" name="sku" value={values.sku} onChange={handleChange} placeholder="e.g. MSE-WL-001" className={inputClass(errors.sku)} />
            </Field>
            <Field label="Category" htmlFor="category" error={errors.category}>
              <input id="category" name="category" list="category-options" value={values.category} onChange={handleChange} placeholder="e.g. Electronics" className={inputClass(errors.category)} />
              <datalist id="category-options">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
          </div>

          <Field label="Product name" htmlFor="name" error={errors.name}>
            <input id="name" name="name" value={values.name} onChange={handleChange} placeholder="e.g. Wireless Mouse" className={inputClass(errors.name)} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price" htmlFor="price" error={errors.price}>
              <input id="price" name="price" type="number" min="0" step="0.01" value={values.price} onChange={handleChange} className={inputClass(errors.price)} />
            </Field>
            <Field label="Unit" htmlFor="unit" error={errors.unit}>
              <input id="unit" name="unit" value={values.unit} onChange={handleChange} placeholder="pcs, box, kg" className={inputClass(errors.unit)} />
            </Field>
            <Field label="Quantity in stock" htmlFor="quantity" error={errors.quantity}>
              <input id="quantity" name="quantity" type="number" min="0" step="1" value={values.quantity} onChange={handleChange} className={inputClass(errors.quantity)} />
            </Field>
            <Field label="Reorder level" htmlFor="reorderLevel" error={errors.reorderLevel}>
              <input id="reorderLevel" name="reorderLevel" type="number" min="0" step="1" value={values.reorderLevel} onChange={handleChange} className={inputClass(errors.reorderLevel)} />
            </Field>
          </div>

          <div className="flex justify-end gap-2 border-t border-rule pt-4">
            <button type="button" onClick={onClose} className="btn btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Add product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
