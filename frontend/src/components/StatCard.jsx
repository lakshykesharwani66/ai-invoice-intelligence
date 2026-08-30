import React from "react";
import {
  TrendingUp,
  TrendingDown
} from "lucide-react";

export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  positive = true,
  subtitle
}) {
  return (
    <div className="stat-card">

      <div className="stat-card-top">

        <div className="stat-icon">
          <Icon size={20} />
        </div>

        {trend && (
          <div
            className={
              positive
                ? "trend positive"
                : "trend negative"
            }
          >

            {positive
              ? <TrendingUp size={14} />
              : <TrendingDown size={14} />
            }

            {trend}

          </div>
        )}

      </div>

      <div className="stat-content">

        <span className="stat-title">
          {title}
        </span>

        <h2>
          {value}
        </h2>

        <small>
          {subtitle}
        </small>

      </div>

    </div>
  );
}