// Data visualization components for NFT analytics
import React from 'react';

interface ChartProps {
  data: Array<{ label: string; value: number; color?: string }>;
  title?: string;
  className?: string;
}

export const BarChart: React.FC<ChartProps> = ({ data, title, className = '' }) => {
  const maxValue = Math.max(...data.map(item => item.value));
  
  return (
    <div className={`bg-white p-6 rounded-lg shadow-md ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center">
            <div className="w-20 text-sm text-gray-600 truncate">{item.label}</div>
            <div className="flex-1 mx-3">
              <div className="bg-gray-200 rounded-full h-4">
                <div
                  className={`h-4 rounded-full ${item.color || 'bg-blue-500'}`}
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                />
              </div>
            </div>
            <div className="w-16 text-sm text-gray-800 text-right">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PieChart: React.FC<ChartProps> = ({ data, title, className = '' }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;
  
  return (
    <div className={`bg-white p-6 rounded-lg shadow-md ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      <div className="flex items-center justify-center">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {data.map((item, index) => {
              const percentage = (item.value / total) * 100;
              const angle = (percentage / 100) * 360;
              const startAngle = currentAngle;
              const endAngle = currentAngle + angle;
              
              const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
              const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
              const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
              const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);
              
              const largeArcFlag = angle > 180 ? 1 : 0;
              
              const pathData = [
                'M 50 50',
                `L ${x1} ${y1}`,
                `A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                'Z'
              ].join(' ');
              
              currentAngle += angle;
              
              return (
                <path
                  key={index}
                  d={pathData}
                  fill={item.color || `hsl(${index * 60}, 70%, 50%)`}
                  stroke="white"
                  strokeWidth="0.5"
                />
              );
            })}
          </svg>
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center">
              <div
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: item.color || `hsl(${index * 60}, 70%, 50%)` }}
              />
              <span className="text-sm text-gray-600">{item.label}</span>
            </div>
            <span className="text-sm font-medium">
              {((item.value / total) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface LineChartProps {
  data: Array<{ x: string; y: number }>;
  title?: string;
  className?: string;
}

export const LineChart: React.FC<LineChartProps> = ({ data, title, className = '' }) => {
  const maxY = Math.max(...data.map(item => item.y));
  const minY = Math.min(...data.map(item => item.y));
  const range = maxY - minY;
  
  return (
    <div className={`bg-white p-6 rounded-lg shadow-md ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      <div className="h-64 flex items-end justify-between space-x-1">
        {data.map((item, index) => {
          const height = range > 0 ? ((item.y - minY) / range) * 100 : 50;
          return (
            <div key={index} className="flex flex-col items-center flex-1">
              <div
                className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                style={{ height: `${height}%` }}
              />
              <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                {item.x}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
