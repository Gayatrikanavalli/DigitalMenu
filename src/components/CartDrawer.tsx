import React, { useState, useRef } from 'react';
import { X, Plus, Minus, Trash2, ArrowRight, Utensils, QrCode } from 'lucide-react';
import { CartItem, Order } from '../types';
import { formatINR, getEffectivePrice } from '../lib/storage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (view: string) => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onClearCart: () => void;
  activeTable: string;
  onOpenTableModal: () => void;
  onPlaceOrder: (orderData: {
    customerName: string;
    customerPhone: string;
    specialInstructions: string;
  }) => Promise<Order>;
  onProceedToPayment?: (orderData: {
    customerName: string;
    customerPhone: string;
    specialInstructions: string;
  }) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onNavigate,
  cartItems,
  onUpdateQuantity,
  onClearCart,
  activeTable,
  onOpenTableModal,
  onPlaceOrder,
  onProceedToPayment,
}) => {
  const customerNameRef = useRef<HTMLInputElement>(null);
  const customerPhoneRef = useRef<HTMLInputElement>(null);
  const specialInstructionsRef = useRef<HTMLTextAreaElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string }>({});

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + getEffectivePrice(item.menuItem) * item.quantity,
    0
  );
  const hasUnavailableItems = cartItems.some(
    (ci) => !ci.menuItem.isAvailable || ci.menuItem.isActive === false
  );
  const tax = Number((subtotal * 0.05).toFixed(2));
  const grandTotal = Number((subtotal + tax).toFixed(2));

  const handlePhoneInput = (e: React.FormEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    const digits = target.value.replace(/\D/g, '').slice(0, 10);
    if (target.value !== digits) target.value = digits;
    if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: undefined }));
  };

  const handleNameInput = () => {
    if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const unavailableItems = cartItems.filter(
      (ci) => !ci.menuItem.isAvailable || ci.menuItem.isActive === false
    );
    if (unavailableItems.length > 0) {
      setErrorMsg(
        `Some items are no longer available: ${unavailableItems.map((ci) => ci.menuItem.name).join(', ')}. Please remove them before checkout.`
      );
      return;
    }

    const customerName = (customerNameRef.current?.value || '').replace(/\s+/g, ' ').trim();
    const customerPhone = (customerPhoneRef.current?.value || '').replace(/\D/g, '').slice(0, 10);
    const specialInstructions = (specialInstructionsRef.current?.value || '').trim();

    if (customerNameRef.current) customerNameRef.current.value = customerName;
    if (customerPhoneRef.current) customerPhoneRef.current.value = customerPhone;

    const nextFieldErrors: { name?: string; phone?: string } = {};
    if (!customerName) {
      nextFieldErrors.name = 'Please enter your name for the order.';
    } else if (customerName.length < 2) {
      nextFieldErrors.name = 'Please enter a valid customer name.';
    }

    if (!customerPhone) {
      nextFieldErrors.phone = 'Please enter your 10-digit Indian mobile number.';
    } else if (!/^[6-9]\d{9}$/.test(customerPhone)) {
      nextFieldErrors.phone = 'Please enter a valid 10-digit Indian mobile number.';
    }

    setFieldErrors(nextFieldErrors);
    if (nextFieldErrors.name || nextFieldErrors.phone) {
      setErrorMsg(nextFieldErrors.name || nextFieldErrors.phone || 'Please correct the highlighted fields.');
      if (nextFieldErrors.name) customerNameRef.current?.focus();
      else customerPhoneRef.current?.focus();
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      setFieldErrors({});
      if (onProceedToPayment) {
        onProceedToPayment({
          customerName,
          customerPhone,
          specialInstructions,
        });
        if (customerNameRef.current) customerNameRef.current.value = '';
        if (customerPhoneRef.current) customerPhoneRef.current.value = '';
        if (specialInstructionsRef.current) specialInstructionsRef.current.value = '';
        onClose();
        return;
      }
      await onPlaceOrder({
        customerName,
        customerPhone,
        specialInstructions,
      });
      if (customerNameRef.current) customerNameRef.current.value = '';
      if (customerPhoneRef.current) customerPhoneRef.current.value = '';
      if (specialInstructionsRef.current) specialInstructionsRef.current.value = '';
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBase =
    'block w-full min-w-0 max-w-full box-border rounded-lg border px-3 py-2.5 text-sm sm:text-base leading-6 ' +
    'bg-white text-stone-900 placeholder:text-stone-400 ' +
    'focus:outline-none focus:ring-2 focus:ring-maroon/30 ' +
    'disabled:opacity-60 disabled:cursor-not-allowed appearance-none';
  const inputOk = 'border-stone-soft focus:border-maroon';
  const inputErr = 'border-red-400 focus:border-red-500 focus:ring-red-200';
  const inputStyle: React.CSSProperties = {
    color: '#292524',
    WebkitTextFillColor: '#292524',
    backgroundColor: '#ffffff',
    caretColor: '#292524',
    opacity: 1,
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/30 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-0 sm:pl-10">
        <div className="flex w-full max-w-md flex-col border-l border-stone-soft bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-stone-soft bg-stone-soft/30 p-4 sm:p-5">
            <div>
              <h2 className="font-serif text-lg font-bold text-stone-900">Your Table Order</h2>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-stone-soft">
                <span>Serving Table:</span>
                <button
                  type="button"
                  onClick={onOpenTableModal}
                  className="flex items-center gap-1 font-bold text-maroon underline hover:text-maroon/80"
                >
                  <QrCode className="h-3 w-3" />
                  <span>{activeTable}</span>
                </button>
              </div>
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-2 text-stone-soft hover:bg-stone-soft/50 hover:text-stone-900"
              aria-label="Close cart"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {cartItems.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center text-stone-soft">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold/10 text-stone-900">
                  <Utensils className="h-8 w-8" />
                </div>
                <h3 className="text-base font-bold text-stone-900">Your order is empty</h3>
                <p className="mt-1 max-w-xs text-xs text-stone-soft">
                  Browse our menu and add items to your table order.
                </p>
                <button
                  onClick={() => {
                    onNavigate?.('/menu');
                    onClose();
                  }}
                  className="mt-5 rounded-lg bg-maroon px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-maroon/90"
                >
                  Browse Dishes
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {cartItems.map(({ menuItem, quantity }) => (
                    <div
                      key={menuItem.id}
                      className="flex flex-col gap-2 rounded-xl border border-stone-soft/80 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {menuItem.foodType === 'veg' ? (
                            <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-emerald-600 bg-white">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            </span>
                          ) : (
                            <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-red-700 bg-white">
                              <span className="h-0 w-0 border-b-[5px] border-l-[3px] border-r-[3px] border-b-red-700 border-l-transparent border-r-transparent" />
                            </span>
                          )}
                          <h4 className="truncate text-sm font-semibold text-stone-900">
                            {menuItem.name}
                          </h4>
                        </div>
                        <div className="mt-1 text-xs tabular-nums text-stone-soft">
                          {formatINR(getEffectivePrice(menuItem))} each
                          {getEffectivePrice(menuItem) < menuItem.price && (
                            <span className="ml-1.5 line-through text-stone-soft/70">{formatINR(menuItem.price)}</span>
                          )}
                        </div>
                      </div>

                      {/* Quantity Stepper & Line Total */}
                      <div className="flex items-center justify-between gap-2 sm:shrink-0 sm:justify-end">
                        <div className="flex shrink-0 items-center gap-2 rounded-lg bg-stone-soft p-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(menuItem.id, quantity - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded border border-stone-soft bg-white text-xs font-bold text-stone-700 hover:bg-stone-soft/50"
                            aria-label="Decrease quantity"
                          >
                            {quantity === 1 ? <Trash2 className="h-3.5 w-3.5 text-red-500" /> : <Minus className="h-3.5 w-3.5" />}
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums text-stone-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(menuItem.id, quantity + 1)}
                            className="flex h-8 w-8 items-center justify-center rounded bg-maroon text-xs font-bold text-white hover:bg-maroon/90"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="min-w-[4rem] shrink-0 text-right">
                          <span className="text-sm font-bold tabular-nums text-stone-900">
                            {formatINR(getEffectivePrice(menuItem) * quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Clear Cart Button */}
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear all items</span>
                  </button>
                </div>

                {/* Customer Details & Order Form */}
                <form id="order-form" onSubmit={handleSubmit} noValidate className="space-y-3 border-t border-stone-soft pt-4">
                  <div>
                    <label htmlFor="customer-name" className="mb-1 block text-xs font-semibold text-stone-soft sm:text-sm">
                      Customer Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="customer-name"
                      name="customerName"
                      type="text"
                      autoComplete="name"
                      autoCapitalize="words"
                      spellCheck={false}
                      defaultValue=""
                      ref={customerNameRef}
                      onInput={handleNameInput}
                      aria-invalid={!!fieldErrors.name}
                      aria-describedby={fieldErrors.name ? 'customer-name-error' : undefined}
                      placeholder="e.g. Rahul Verma"
                      className={`${inputBase} ${fieldErrors.name ? inputErr : inputOk}`}
                      style={inputStyle}
                    />
                    {fieldErrors.name ? (
                      <p id="customer-name-error" className="mt-1 text-xs font-medium text-red-600">{fieldErrors.name}</p>
                    ) : (
                      <p className="mt-1 text-[11px] text-stone-soft">Enter the name for this table order (spaces allowed).</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="customer-phone" className="mb-1 block text-xs font-semibold text-stone-soft sm:text-sm">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="customer-phone"
                      name="customerPhone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      defaultValue=""
                      ref={customerPhoneRef}
                      onInput={handlePhoneInput}
                      aria-invalid={!!fieldErrors.phone}
                      aria-describedby={fieldErrors.phone ? 'customer-phone-error' : undefined}
                      placeholder="10-digit mobile number"
                      className={`${inputBase} ${fieldErrors.phone ? inputErr : inputOk}`}
                      style={inputStyle}
                    />
                    {fieldErrors.phone ? (
                      <p id="customer-phone-error" className="mt-1 text-xs font-medium text-red-600">{fieldErrors.phone}</p>
                    ) : (
                      <p className="mt-1 text-[11px] text-stone-soft">Enter exactly 10 digits (Indian mobile number, digits only).</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="customer-notes" className="mb-1 block text-xs font-semibold text-stone-soft sm:text-sm">
                      Special Cooking Instructions
                    </label>
                    <textarea
                      id="customer-notes"
                      name="specialInstructions"
                      rows={2}
                      defaultValue=""
                      ref={specialInstructionsRef}
                      placeholder="Any preferences for the kitchen (optional)"
                      className={`${inputBase} ${inputOk} resize-none`}
                      style={inputStyle}
                    />
                  </div>

                  {errorMsg && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-700">
                      {errorMsg}
                    </div>
                  )}
                </form>
              </>
            )}
          </div>

          {/* Footer: Price breakdown & Submit Order */}
          {cartItems.length > 0 && (
            <div className="space-y-3 border-t border-stone-soft bg-stone-soft/30 p-4 sm:p-6">
              <div className="space-y-1.5 text-xs text-stone-soft sm:text-sm">
                <div className="flex justify-between gap-2">
                  <span className="min-w-0">Subtotal</span>
                  <span className="shrink-0 font-semibold tabular-nums text-stone-900">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="min-w-0">Restaurant GST (5%)</span>
                  <span className="shrink-0 font-semibold tabular-nums text-stone-900">
                    {formatINR(tax)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="min-w-0">Table Service &amp; Packaging</span>
                  <span className="shrink-0 font-semibold text-emerald-700">FREE (?0)</span>
                </div>
                <div className="flex justify-between gap-2 border-t border-stone-soft pt-2 text-base font-bold text-stone-900 sm:text-lg">
                  <span className="min-w-0">Total Payable</span>
                  <span className="shrink-0 tabular-nums text-maroon">{formatINR(grandTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                form="order-form"
                disabled={isSubmitting || hasUnavailableItems}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-maroon px-4 py-3 text-sm font-bold text-white shadow-sm shadow-maroon/30 transition-all hover:bg-maroon/90 active:bg-maroon/80 disabled:bg-stone-soft disabled:text-stone-soft sm:text-base"
              >
                {isSubmitting ? (
                  <span>Sending to Kitchen...</span>
                ) : (
                  <>
                    <span>Proceed to Payment</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-stone-soft">
                Pay at table via UPI, Card, or Cash when food arrives.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
