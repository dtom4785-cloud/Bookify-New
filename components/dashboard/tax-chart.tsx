"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const data = [
    { name: 'VAT (UK)', value: 2400 },
    { name: 'Sales Tax (US)', value: 1200 },
    { name: 'GST (CA)', value: 300 },
    { name: 'Zero Rated', value: 800 },
];

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#9ca3af'];

export function TaxChart() {
    return (
        <GlassCard className="h-[400px] flex flex-col">
            <div className="mb-2">
                <h3 className="text-lg font-semibold">Tax Liability</h3>
                <p className="text-sm text-muted-foreground">Breakdown by region</p>
            </div>
            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                backdropFilter: 'blur(10px)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                borderRadius: '12px',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                            }}
                            itemStyle={{ color: '#1f2937' }}
                        />
                        <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </GlassCard>
    );
}
