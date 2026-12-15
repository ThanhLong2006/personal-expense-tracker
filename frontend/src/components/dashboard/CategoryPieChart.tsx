import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { motion } from 'framer-motion'

interface CategoryData {
  name: string
  value: number
  color: string
  icon?: string
}

interface CategoryPieChartProps {
  data: CategoryData[]
  loading?: boolean
}

const CategoryPieChart = ({ data, loading = false }: CategoryPieChartProps) => {
  const COLORS = [
    '#0EA5E9',
    '#38BDF8',
    '#0284C7',
    '#0369A1',
    '#075985',
    '#F59E0B',
    '#F97316',
    '#64748B',
    '#14B8A6',
    '#6366F1',
  ]

  const total = data.reduce((sum, item) => sum + item.value, 0)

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
  }: {
    active?: boolean
    payload?: Array<{ name?: string; value: number }>
  }) => {
    if (active && payload && payload.length) {
      const item = payload[0]
      const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0'
      return (
        <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
          <p className="font-semibold">{item.name}</p>
          <p className="text-primary font-bold">{formatCurrency(item.value)}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{percent}% tổng chi</p>
        </div>
      )
    }
    return null
  }

  const renderLabel = (entry: { value: number }) => {
    if (total <= 0) return ''
    const percent = (entry.value / total) * 100
    if (percent < 6) return ''
    return `${percent.toFixed(0)}%`
  }

  if (loading) {
    return (
      <div className="h-[360px] flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    )
  }

  if (data.length === 0 || total === 0) {
    return (
      <div className="h-[360px] flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Chưa có dữ liệu chi tiêu trong khoảng thời gian này
          </p>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
            Thêm giao dịch để xem biểu đồ phân bổ
          </p>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="w-full h-[360px] min-w-0"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 10, right: 16, left: 16, bottom: 10 }}>
          <Pie
            data={data}
            cx="50%"
            cy="46%"
            labelLine={false}
            label={renderLabel}
            outerRadius="74%"
            innerRadius="38%"
            fill="#8884d8"
            dataKey="value"
            animationBegin={0}
            animationDuration={700}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color || COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            wrapperStyle={{ paddingTop: 12, fontSize: 12 }}
            formatter={(value, entry: { color?: string }) => (
              <span style={{ color: entry.color }} className="font-medium">
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </motion.div>
  )
}

export default CategoryPieChart
