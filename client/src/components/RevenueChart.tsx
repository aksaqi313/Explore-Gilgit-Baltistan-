import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Dataset {
  label: string;
  data: number[];
  backgroundColor: string;
}

interface ChartData {
  labels: string[];
  datasets: Dataset[];
}

// Legacy data format for backward compatibility
interface LegacyChartData {
  name: string;
  hotels: number;
  restaurants: number;
  cars: number;
  guides: number;
  travelPackages?: number;
}

type RevenueChartProps = {
  data: ChartData | LegacyChartData[];
};

// Format currency with PKR
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

const RevenueChart: React.FC<RevenueChartProps> = ({ data }) => {
  // Check if using legacy format (array of objects with direct properties)
  const isLegacyFormat = Array.isArray(data) && data.length > 0 && 'name' in data[0];

  // If no data provided or data is incomplete/incorrect, show a placeholder
  if (!data || (isLegacyFormat && data.length === 0)) {
    return (
      <div className="h-80 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-500">No chart data available</p>
        </div>
      </div>
    );
  }
  
  // For the new format, validate structure
  if (!isLegacyFormat) {
    const chartDataObj = data as ChartData;
    if (!chartDataObj.datasets || !Array.isArray(chartDataObj.datasets) || 
        !chartDataObj.labels || !Array.isArray(chartDataObj.labels)) {
      return (
        <div className="h-80 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <p className="text-gray-500">Invalid chart data format</p>
          </div>
        </div>
      );
    }
  }
  
  // Process the data based on format
  let chartData: any[];
  
  if (isLegacyFormat) {
    // Legacy format - array of objects with direct properties
    chartData = (data as LegacyChartData[]).map(item => ({
      ...item,
      travelPackages: item.travelPackages || 0
    }));
  } else {
    // New format with labels and datasets
    const chartDataObj = data as ChartData;
    chartData = chartDataObj.labels.map((label, index) => {
      const dataPoint: any = { name: label };
      
      // Add each dataset value to the data point
      chartDataObj.datasets.forEach(dataset => {
        if (dataset.label) {
          const key = dataset.label.toLowerCase().replace(/\s+/g, '');
          dataPoint[key] = dataset.data[index] || 0;
        }
      });
      
      return dataPoint;
    });
  }
  
  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          width={500}
          height={300}
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis 
            tickFormatter={(value) => {
              if (value >= 1000) {
                return `${Math.round(value / 1000)}k`;
              }
              return value;
            }}
          />
          <Tooltip 
            formatter={(value: any) => {
              if (value === undefined || isNaN(value)) return ['PKR 0', undefined];
              return [formatCurrency(value), undefined];
            }}
            labelFormatter={(label) => `Period: ${label}`}
          />
          <Legend />
          <Bar dataKey="hotels" name="Hotels" fill="#3b82f6" />
          <Bar dataKey="restaurants" name="Restaurants" fill="#22c55e" />
          <Bar dataKey="cars" name="Cars" fill="#eab308" />
          <Bar dataKey="guides" name="Tour Guides" fill="#a855f7" />
          <Bar dataKey="travelpackages" name="Travel Packages" fill="#ec4899" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;
