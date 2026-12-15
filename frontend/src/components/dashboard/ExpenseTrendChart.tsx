import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts'
import { motion } from 'framer-motion'
import { useState } from 'react'

interface TrendData {
  date: string
  amount: number
  transactions: number
  thu?: number
  chi?: number
}

export interface ExpenseTrendChartProps {
  data: TrendData[]
  period: 'day' | 'week' | 'month' | 'year'
  loading?: boolean
  type?: 'income' | 'expense' | 'both'
}

const formatCompactVnd = (value: number) => {
  const abs = Math.abs(value)
  if (abs === 0) return '0'
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} Tỷ`
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} Tr`
  if (abs >= 1_000) return `${Math.round(value / 1_000)} K`
  return `${value}`
}

const ExpenseTrendChart = ({
  data,
  period,
  loading = false,
  type = 'expense',
}: ExpenseTrendChartProps) => {
  const [chartType, setChartType] = useState<'bar' | 'line' | 'area'>('bar')

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value)
  }

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean
    payload?: Array<{ name?: string; value?: number; color?: string }>
    label?: string | number
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
          <p className="font-semibold mb-1.5 text-xs text-slate-500 dark:text-slate-400">
            {formatXAxisLabel(String(label ?? ''))}
          </p>
          {payload.map((entry, index: number) => (
            <p key={index} style={{ color: entry.color }} className="font-bold text-sm">
              {entry.name}: {formatCurrency(Number(entry.value || 0))}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const formatXAxisLabel = (tickItem: string) => {
    try {
      const date = new Date(tickItem)
      if (isNaN(date.getTime())) return tickItem

      if (period === 'day' || period === 'week') {
        return date.toLocaleDateString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
        })
      } else if (period === 'month' || period === 'year') {
        return `T${date.getMonth() + 1}/${String(date.getFullYear()).slice(-2)}`
      }
      return tickItem
    } catch {
      return tickItem
    }
  }

  if (loading) {
    return (
      <div className="h-[340px] flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="h-[340px] flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400">Chưa có dữ liệu</p>
        </div>
      </div>
    )
  }

  const commonMargin = { top: 16, right: 20, left: 10, bottom: 20 }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full min-w-0"
    >
      {/* Chart type selector */}
      <div className="flex justify-end mb-3 gap-2">
        <button
          type="button"
          onClick={() => setChartType('bar')}
          className={`btn btn-xs sm:btn-sm ${
            chartType === 'bar'
              ? 'bg-[#0EA5E9] text-white border-none'
              : 'btn-ghost text-slate-600 dark:text-slate-300'
          }`}
        >
          Cột
        </button>
        <button
          type="button"
          onClick={() => setChartType('line')}
          className={`btn btn-xs sm:btn-sm ${
            chartType === 'line'
              ? 'bg-[#0EA5E9] text-white border-none'
              : 'btn-ghost text-slate-600 dark:text-slate-300'
          }`}
        >
          Đường
        </button>
        <button
          type="button"
          onClick={() => setChartType('area')}
          className={`btn btn-xs sm:btn-sm ${
            chartType === 'area'
              ? 'bg-[#0EA5E9] text-white border-none'
              : 'btn-ghost text-slate-600 dark:text-slate-300'
          }`}
        >
          Vùng
        </button>
      </div>

      {/* Chart */}
      <div className="h-[320px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={data} margin={commonMargin}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.4} />
              <XAxis
                dataKey="date"
                tickFormatter={formatXAxisLabel}
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                tickMargin={8}
                minTickGap={16}
                height={36}
              />
              <YAxis
                width={68}
                tickFormatter={formatCompactVnd}
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: 8 }} />
              {(type === 'expense' || type === 'both') && (
                <Bar
                  dataKey="chi"
                  fill="#F97316"
                  name="Chi tiêu"
                  radius={[6, 6, 0, 0]}
                  animationDuration={700}
                />
              )}
              {(type === 'income' || type === 'both') && (
                <Bar
                  dataKey="thu"
                  fill="#0EA5E9"
                  name="Thu nhập"
                  radius={[6, 6, 0, 0]}
                  animationDuration={700}
                />
              )}
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart data={data} margin={commonMargin}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.4} />
              <XAxis
                dataKey="date"
                tickFormatter={formatXAxisLabel}
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                tickMargin={8}
                minTickGap={16}
                height={36}
              />
              <YAxis
                width={68}
                tickFormatter={formatCompactVnd}
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: 8 }} />
              {(type === 'expense' || type === 'both') && (
                <Line
                  type="monotone"
                  dataKey="chi"
                  stroke="#F97316"
                  strokeWidth={3}
                  name="Chi tiêu"
                  dot={{ fill: '#F97316', r: 4 }}
                  activeDot={{ r: 6 }}
                  animationDuration={700}
                />
              )}
              {(type === 'income' || type === 'both') && (
                <Line
                  type="monotone"
                  dataKey="thu"
                  stroke="#0EA5E9"
                  strokeWidth={3}
                  name="Thu nhập"
                  dot={{ fill: '#0EA5E9', r: 4 }}
                  activeDot={{ r: 6 }}
                  animationDuration={700}
                />
              )}
            </LineChart>
          ) : (
            <AreaChart data={data} margin={commonMargin}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.4} />
              <XAxis
                dataKey="date"
                tickFormatter={formatXAxisLabel}
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                tickMargin={8}
                minTickGap={16}
                height={36}
              />
              <YAxis
                width={68}
                tickFormatter={formatCompactVnd}
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: 8 }} />
              {(type === 'expense' || type === 'both') && (
                <Area
                  type="monotone"
                  dataKey="chi"
                  stroke="#F97316"
                  strokeWidth={2}
                  fill="#F97316"
                  fillOpacity={0.25}
                  name="Chi tiêu"
                  animationDuration={700}
                />
              )}
              {(type === 'income' || type === 'both') && (
                <Area
                  type="monotone"
                  dataKey="thu"
                  stroke="#0EA5E9"
                  strokeWidth={2}
                  fill="#0EA5E9"
                  fillOpacity={0.25}
                  name="Thu nhập"
                  animationDuration={700}
                />
              )}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}

export default ExpenseTrendChart
