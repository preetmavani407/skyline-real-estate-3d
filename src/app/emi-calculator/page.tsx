"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHero } from "@/components/shared/status-badge";
import { useApp } from "@/components/providers/app-providers";
import { calculateEMI, formatINR } from "@/lib/utils";

function EmiContent() {
  const sp = useSearchParams();
  const initialPrice = Number(sp.get("price") ?? 16000000);

  const [propertyPrice, setPropertyPrice] = useState(
    Number.isFinite(initialPrice) && initialPrice >= 2000000 ? initialPrice : 16000000
  );
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.65);
  const [tenureYears, setTenureYears] = useState(20);
  const [processingFeePct, setProcessingFeePct] = useState(0.5);

  const downPayment = Math.round((propertyPrice * downPaymentPct) / 100);
  const loanAmount = Math.max(0, propertyPrice - downPayment);
  const processingFee = Math.round((loanAmount * processingFeePct) / 100);

  const emiData = useMemo(
    () => calculateEMI(loanAmount, interestRate, tenureYears),
    [loanAmount, interestRate, tenureYears]
  );

  const pieData = [
    { name: "Principal Amount", value: loanAmount },
    { name: "Total Interest", value: emiData.totalInterest },
  ];

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sliders */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-7 border border-navy/8 space-y-6">
          <h2 className="font-display text-xl font-semibold text-navy">
            Loan Parameters
          </h2>

          {[
            {
              label: "Property Price",
              valueDisplay: formatINR(propertyPrice),
              min: 3000000,
              max: 150000000,
              step: 500000,
              value: propertyPrice,
              onChange: setPropertyPrice,
            },
            {
              label: "Down Payment (%)",
              valueDisplay: `${downPaymentPct}% (${formatINR(downPayment, true)})`,
              min: 10,
              max: 80,
              step: 5,
              value: downPaymentPct,
              onChange: setDownPaymentPct,
            },
            {
              label: "Interest Rate (p.a.)",
              valueDisplay: `${interestRate.toFixed(2)}%`,
              min: 6.5,
              max: 13.5,
              step: 0.05,
              value: interestRate,
              onChange: setInterestRate,
            },
            {
              label: "Loan Duration",
              valueDisplay: `${tenureYears} Years`,
              min: 5,
              max: 30,
              step: 1,
              value: tenureYears,
              onChange: setTenureYears,
            },
            {
              label: "Processing Fee (%)",
              valueDisplay: `${processingFeePct.toFixed(2)}% (${formatINR(processingFee)})`,
              min: 0,
              max: 2,
              step: 0.1,
              value: processingFeePct,
              onChange: setProcessingFeePct,
            },
          ].map((ctrl) => (
            <div key={ctrl.label} className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#4A5568]">{ctrl.label}</span>
                <span className="font-bold text-navy tabular-nums">
                  {ctrl.valueDisplay}
                </span>
              </div>
              <input aria-label="Loan parameter"
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.value}
                onChange={(e) => ctrl.onChange(Number(e.target.value))}
                className="w-full accent-gold"
              />
            </div>
          ))}
        </div>

        {/* KPIs + Donut */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-navy text-white rounded-3xl p-8 border border-gold/25 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold font-semibold">
                  Estimated Monthly EMI
                </p>
                <div className="font-display text-4xl font-semibold text-gold-light mt-1 tabular-nums">
                  {formatINR(emiData.monthlyEmi)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10 text-xs">
                <div>
                  <span className="text-white/60">Loan Amount</span>
                  <div className="font-semibold text-sm tabular-nums mt-0.5">
                    {formatINR(loanAmount, true)}
                  </div>
                </div>
                <div>
                  <span className="text-white/60">Total Interest</span>
                  <div className="font-semibold text-sm tabular-nums mt-0.5 text-amber-300">
                    {formatINR(emiData.totalInterest, true)}
                  </div>
                </div>
                <div>
                  <span className="text-white/60">Total Repayment</span>
                  <div className="font-semibold text-sm tabular-nums mt-0.5">
                    {formatINR(emiData.totalRepayment, true)}
                  </div>
                </div>
                <div>
                  <span className="text-white/60">Processing Fee</span>
                  <div className="font-semibold text-sm tabular-nums mt-0.5">
                    {formatINR(processingFee)}
                  </div>
                </div>
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    <Cell fill="#C9A96E" />
                    <Cell fill="#3B82F6" />
                  </Pie>
                  <Tooltip
                    formatter={(val) => formatINR(Number(val))}
                    contentStyle={{
                      background: "#070D19",
                      border: "1px solid #C9A96E55",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Yearly Principal vs Interest Chart */}
          <div className="bg-white rounded-3xl p-6 border border-navy/8">
            <h3 className="font-display text-lg font-semibold text-navy mb-4">
              Annual Principal vs. Interest Amortization
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={emiData.schedule}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                  />
                  <Tooltip formatter={(v) => formatINR(Number(v))} />
                  <Bar dataKey="principalPaid" stackId="a" fill="#0B1324" name="Principal" />
                  <Bar dataKey="interestPaid" stackId="a" fill="#C9A96E" name="Interest" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Year-by-year table */}
      <div className="bg-white rounded-3xl border border-navy/8 overflow-x-auto">
        <div className="p-5 border-b border-navy/8">
          <h3 className="font-display text-lg font-semibold text-navy">
            Year-by-Year Repayment Schedule
          </h3>
        </div>
        <table className="w-full text-left text-xs min-w-150">
          <thead className="bg-alabaster text-[#64748B] uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3 px-5">Year</th>
              <th className="py-3 px-5">Principal Paid</th>
              <th className="py-3 px-5">Interest Paid</th>
              <th className="py-3 px-5">Total Annual Outflow</th>
              <th className="py-3 px-5 text-right">Remaining Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/6 tabular-nums">
            {emiData.schedule.map((row) => (
              <tr key={row.year} className="hover:bg-alabaster/60">
                <td className="py-2.5 px-5 font-semibold">Year {row.year}</td>
                <td className="py-2.5 px-5">{formatINR(row.principalPaid)}</td>
                <td className="py-2.5 px-5 text-gold-dark">{formatINR(row.interestPaid)}</td>
                <td className="py-2.5 px-5">{formatINR(row.principalPaid + row.interestPaid)}</td>
                <td className="py-2.5 px-5 text-right font-semibold">{formatINR(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function EmiCalculatorPage() {
  const { t } = useApp();
  return (
    <div>
      <PageHero
        eyebrow={t.pages.emiEyebrow}
        title={t.pages.emiTitle}
        subtitle={t.pages.emiSubtitle}
      />
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading calculator…</div>}>
        <EmiContent />
      </Suspense>
    </div>
  );
}
