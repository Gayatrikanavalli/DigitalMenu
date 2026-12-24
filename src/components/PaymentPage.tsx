import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Banknote, Smartphone, CreditCard, Landmark, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { CartItem, Order, PaymentMethod, PaymentStatus } from '../types';
import { formatINR } from '../lib/storage';

interface PaymentPageProps {
  cart: CartItem[];
  customer: { customerName: string; customerPhone: string; specialInstructions: string } | null;
  onBack: () => void;
  onContinueShopping?: () => void;
  onViewOrder?: () => void;
  onPay: (payment: {
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    paymentDetail: string;
    isDemoPayment: boolean;
  }) => Promise<Order>;
  onOrderPlaced: (order: Order) => void;
}

const paymentOptions: {
  id: PaymentMethod;
  label: string;
  description: string;
  icon: React.ElementType;
  demo: boolean;
  detail: string;
}[] = [
  { id: 'cod', label: 'Cash on Delivery', description: 'Pay at the table when your food arrives', icon: Banknote, demo: false, detail: 'Pay at table' },
  { id: 'upi', label: 'UPI (Demo)', description: 'Google Pay, PhonePe, Paytm and more', icon: Smartphone, demo: true, detail: 'UPI (Demo)' },
  { id: 'debit_card', label: 'Debit Card (Demo)', description: 'Visa, Mastercard, RuPay debit cards', icon: CreditCard, demo: true, detail: 'Debit Card (Demo)' },
  { id: 'credit_card', label: 'Credit Card (Demo)', description: 'Visa, Mastercard, RuPay credit cards', icon: CreditCard, demo: true, detail: 'Credit Card (Demo)' },
  { id: 'net_banking', label: 'Net Banking (Demo)', description: 'All major Indian banks', icon: Landmark, demo: true, detail: 'Net Banking (Demo)' },
];

const demoBanks = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank'];

const paymentMethodLabel = (method: PaymentMethod) => paymentOptions.find((option) => option.id === method)?.label || method;

export const PaymentPage: React.FC<PaymentPageProps> = ({ cart, customer, onBack, onContinueShopping, onViewOrder, onPay, onOrderPlaced }) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('cod');
  const [demoResult, setDemoResult] = useState<'success' | 'failure'>('success');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentResult, setPaymentResult] = useState<'idle' | 'success' | 'failure'>('idle');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const [upiId, setUpiId] = useState('demo@upi');
  const [cardName, setCardName] = useState('Demo User');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/30');
  const [cvv, setCvv] = useState('123');
  const [selectedBank, setSelectedBank] = useState(demoBanks[0]);

  const subtotal = cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const selectedOption = paymentOptions.find((option) => option.id === selectedMethod) || paymentOptions[0];
  const isDemo = selectedOption.demo;

  const validateDemoDetails = (): string => {
    if (selectedMethod === 'upi') {
      const value = upiId.trim();
      if (!value || !value.includes('@')) return 'Enter a valid dummy UPI ID.';
    }

    if (selectedMethod === 'debit_card' || selectedMethod === 'credit_card') {
      if (!cardName.trim()) return 'Enter the cardholder name.';
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length !== 16) return 'Enter a 16-digit dummy card number.';
      if (!/^\d{2}\/\d{2}$/.test(expiry)) return 'Enter expiry as MM/YY.';
      if (!/^\d{3,4}$/.test(cvv)) return 'Enter a 3 or 4 digit CVV.';
    }

    if (selectedMethod === 'net_banking' && !selectedBank) {
      return 'Select a demo bank.';
    }

    return '';
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const handlePay = async () => {
    if (cart.length === 0) {
      setError('Your cart is empty. Please add items before payment.');
      return;
    }

    setError('');

    if (isDemo) {
      const validationError = validateDemoDetails();
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setIsProcessing(true);

    try {
      if (isDemo && demoResult === 'failure') {
        await new Promise((resolve) => window.setTimeout(resolve, 1000));
        setPaymentResult('failure');
        setError('Demo payment failed. Please retry or choose another payment method.');
        return;
      }

      await new Promise((resolve) => window.setTimeout(resolve, 900));

      const order = await onPay({
        paymentMethod: selectedMethod,
        paymentStatus: selectedMethod === 'cod' ? 'cod_pending' : 'paid',
        paymentDetail: selectedOption.detail,
        isDemoPayment: isDemo,
      });

      setCompletedOrder(order);
      setPaymentResult('success');
    } catch (err: any) {
      setError(err?.message || 'Unable to process payment. Please try again.');
      setPaymentResult('failure');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTryAgain = () => {
    setPaymentResult('idle');
    setError('');
  };

  const paymentStatusLabel = (status?: string) => {
    if (status === 'paid') return 'Paid';
    if (status === 'cod_pending') return 'Pending (Pay at table)';
    if (status === 'failed') return 'Failed';
    if (status === 'pending') return 'Pending';
    return status || 'Pending';
  };

  if (cart.length === 0 && paymentResult === 'idle') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-stone-soft bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-soft text-stone-soft">
            <Smartphone className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-stone-900">Your cart is empty</h1>
          <p className="mt-2 text-sm text-stone-soft">Add items to your cart before proceeding to payment.</p>
          <button type="button" onClick={onBack} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-maroon px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-maroon/90">
            <ArrowLeft className="h-4 w-4" />
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  if (paymentResult === 'success' && completedOrder) {
    const isSuccessPayment = completedOrder.paymentMethod !== 'cod';
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg rounded-2xl border border-stone-soft bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-5 text-2xl font-bold font-serif text-stone-900 sm:text-3xl">
            Order Placed Successfully!
          </h1>
          <p className="mt-2 text-sm text-stone-soft">
            {isSuccessPayment
              ? 'Your demo payment was completed successfully.'
              : 'Your order has been sent to the kitchen. Payment will be collected at the table.'}
          </p>

          <div className="mt-6 rounded-xl border border-stone-soft bg-stone-soft/30 p-4 text-left text-sm text-stone-soft">
            <div className="flex justify-between gap-4 py-1">
              <span>Order ID</span>
              <span className="font-semibold text-stone-900">{completedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span>Payment Method</span>
              <span className="font-semibold text-stone-900">{paymentMethodLabel(completedOrder.paymentMethod || selectedMethod)}</span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span>Total Amount</span>
              <span className="font-semibold tabular-nums text-stone-900">{formatINR(completedOrder.total)}</span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span>Payment Status</span>
              <span className={`font-semibold ${completedOrder.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-maroon'}`}>
                {paymentStatusLabel(completedOrder.paymentStatus)}
              </span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span>Order Date &amp; Time</span>
              <span className="font-semibold text-stone-900">{new Date(completedOrder.createdAt).toLocaleString()}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => (onViewOrder ? onViewOrder() : onOrderPlaced(completedOrder))}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-maroon/90"
            >
              View My Order
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => (onContinueShopping ? onContinueShopping() : onBack())}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-soft bg-white px-5 py-3 text-sm font-semibold text-stone-soft transition-colors hover:bg-stone-soft/50"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (paymentResult === 'failure') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg rounded-2xl border border-stone-soft bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
            <XCircle className="h-9 w-9" />
          </div>
          <h1 className="mt-5 text-2xl font-bold font-serif text-stone-900 sm:text-3xl">Payment Failed</h1>
          <p className="mt-2 text-sm text-stone-soft">
            {error || 'Your demo payment could not be processed. Please try again.'}
          </p>

          <div className="mt-6 rounded-xl border border-stone-soft bg-stone-soft/30 p-4 text-left text-sm text-stone-soft">
            <div className="flex justify-between gap-4 py-1">
              <span>Payment Method</span>
              <span className="font-semibold text-stone-900">{paymentMethodLabel(selectedMethod)}</span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span>Amount</span>
              <span className="font-semibold tabular-nums text-stone-900">{formatINR(total)}</span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span>Payment Status</span>
              <span className="font-semibold text-red-700">Failed</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={handleTryAgain}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-maroon/90"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-soft bg-white px-5 py-3 text-sm font-semibold text-stone-soft transition-colors hover:bg-stone-soft/50"
            >
              Back to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-stone-900">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-stone-soft hover:text-maroon transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif text-stone-900 sm:text-3xl">Payment</h1>
          <p className="mt-1 text-sm text-stone-soft">Review your order and choose a payment method.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-stone-soft bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-stone-900">Order Summary</h2>
            <div className="mt-4 space-y-3">
              {cart.map(({ menuItem, quantity }) => (
                <div key={menuItem.id} className="flex items-start justify-between gap-4 border-b border-stone-soft pb-3 last:border-b-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-stone-900">{menuItem.name}</div>
                    <div className="mt-1 text-xs text-stone-soft">
                      {formatINR(menuItem.price)} x {quantity}
                    </div>
                  </div>
                  <div className="shrink-0 text-sm font-bold tabular-nums text-stone-900">
                    {formatINR(menuItem.price * quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-stone-soft pt-4 text-sm text-stone-soft">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums text-stone-900">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Restaurant GST (5%)</span>
                <span className="font-semibold tabular-nums text-stone-900">{formatINR(tax)}</span>
              </div>
              <div className="flex justify-between">
                <span>Table Service &amp; Packaging</span>
                <span className="font-semibold text-emerald-700">FREE (₹0)</span>
              </div>
              <div className="flex justify-between border-t border-stone-soft pt-3 text-base font-bold text-stone-900">
                <span>Final Payable Amount</span>
                <span className="tabular-nums text-maroon">{formatINR(total)}</span>
              </div>
            </div>

            {customer && (
              <div className="mt-5 rounded-xl border border-stone-soft bg-stone-soft/30 p-4 text-sm text-stone-soft">
                <div className="font-semibold text-stone-900">Customer Details</div>
                <div className="mt-2 space-y-1">
                  <div>{customer.customerName}</div>
                  <div>{customer.customerPhone}</div>
                  {customer.specialInstructions && <div className="text-stone-soft">{customer.specialInstructions}</div>}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-stone-soft bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-stone-900">Payment Method</h2>
            <p className="mt-1 text-sm text-stone-soft">Choose how you would like to pay for this order.</p>

            <div className="mt-4 space-y-3">
              {paymentOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = selectedMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedMethod(option.id)}
                    disabled={isProcessing}
                    className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                      isSelected ? 'border-maroon/50 bg-maroon/5' : 'border-stone-soft bg-white hover:border-maroon/30 hover:bg-stone-soft/50'
                    }`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isSelected ? 'bg-maroon text-white' : 'bg-stone-soft text-stone-soft'}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                        {option.label}
                        {option.demo && <span className="rounded-full bg-gold/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-900">Demo</span>}
                      </span>
                      <span className="mt-1 block text-xs text-stone-soft">{option.description}</span>
                    </span>
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${isSelected ? 'border-maroon bg-maroon' : 'border-stone-soft'}`}>
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-white" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedMethod === 'upi' && (
              <div className="mt-5 rounded-xl border border-stone-soft bg-stone-soft/30 p-4">
                <label className="text-sm font-semibold text-stone-900">Dummy UPI ID</label>
                <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@bank" className="mt-2 w-full rounded-lg border border-stone-soft px-3 py-2 text-sm focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
                <p className="mt-2 text-xs text-stone-soft">Use any dummy value such as demo@upi. No real payment is processed.</p>
              </div>
            )}

            {(selectedMethod === 'debit_card' || selectedMethod === 'credit_card') && (
              <div className="mt-5 grid gap-3 rounded-xl border border-stone-soft bg-stone-soft/30 p-4">
                <div>
                  <label className="text-sm font-semibold text-stone-900">Cardholder Name</label>
                  <input type="text" value={cardName} onChange={(e) => setCardName(e.target.value)} className="mt-2 w-full rounded-lg border border-stone-soft px-3 py-2 text-sm focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-stone-900">Card Number</label>
                  <input type="text" value={cardNumber} onChange={(e) => setCardNumber(formatCardNumber(e.target.value))} placeholder="4242 4242 4242 4242" className="mt-2 w-full rounded-lg border border-stone-soft px-3 py-2 text-sm focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-semibold text-stone-900">Expiry Date</label>
                    <input type="text" value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="MM/YY" className="mt-2 w-full rounded-lg border border-stone-soft px-3 py-2 text-sm focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-stone-900">CVV</label>
                    <input type="password" value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="123" className="mt-2 w-full rounded-lg border border-stone-soft px-3 py-2 text-sm focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
                  </div>
                </div>
                <p className="text-xs text-stone-soft">Demo card details only. Real card data is never processed or stored.</p>
              </div>
            )}

            {selectedMethod === 'net_banking' && (
              <div className="mt-5 rounded-xl border border-stone-soft bg-stone-soft/30 p-4">
                <label className="text-sm font-semibold text-stone-900">Select Demo Bank</label>
                <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)} className="mt-2 w-full rounded-lg border border-stone-soft px-3 py-2 text-sm focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20">
                  {demoBanks.map((bank) => (
                    <option key={bank} value={bank}>{bank}</option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-stone-soft">This is a simulated bank selection for demonstration only.</p>
              </div>
            )}

            {isDemo && (
              <div className="mt-5 rounded-xl border border-maroon/20 bg-maroon/5 p-4">
                <div className="text-sm font-semibold text-stone-900">Demo Payment Simulation</div>
                <p className="mt-1 text-xs text-stone-soft">Choose whether the simulated demo payment succeeds or fails.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => setDemoResult('success')} disabled={isProcessing} className={`rounded-lg px-3 py-2 text-xs font-semibold ${demoResult === 'success' ? 'bg-emerald-600 text-white' : 'bg-white text-stone-900 border border-emerald-200/50'}`}>
                    Simulate Success
                  </button>
                  <button type="button" onClick={() => setDemoResult('failure')} disabled={isProcessing} className={`rounded-lg px-3 py-2 text-xs font-semibold ${demoResult === 'failure' ? 'bg-red-600 text-white' : 'bg-white text-stone-900 border border-stone-soft/50'}`}>
                    Simulate Failure
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
            )}

            <button
              type="button"
              onClick={handlePay}
              disabled={isProcessing}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-maroon px-4 py-3 text-sm font-bold text-white shadow-sm shadow-maroon/30 transition-all hover:bg-maroon/90 active:bg-maroon/80 disabled:cursor-not-allowed disabled:bg-stone-soft disabled:text-stone-soft"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <span>Pay Now</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs text-stone-soft">
              {selectedMethod === 'cod' ? 'You will pay at the table when your order is served.' : 'This payment is simulated for demo purposes only. No real payment is processed.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
