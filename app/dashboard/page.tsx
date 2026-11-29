
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  MessageSquare,
  Package,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/StatsCard";
import { RatingChart } from "@/components/RatingChart";
import { FeedbackTable } from "@/components/FeedbackTable";

import { DashboardService } from "@/services/dashboard";
import { AuthService } from "@/services/auth";
import type { DashboardResponse } from "@/types/dashboard";

export default function DashboardPage() {
  const router = useRouter();

  const [dashboard, setDashboard] =
    useState<DashboardResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(false);

        // First check whether the user is authenticated
        const user = await AuthService.getCurrentUser();

        if (!user) {
          router.replace("/auth");
          return;
        }

        // Fetch analytics only after authentication
        const data = await DashboardService.getDashboard();

        setDashboard(data);
      } catch (err) {
        console.error("Dashboard loading failed:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [router]);

  if (loading) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="text-muted-foreground">
        Checking authentication...
      </p>
    </div>
  );
}

  if (error || !dashboard) {
  return null;
}

  const hasFeedback = dashboard.feedback.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Dashboard
          </h1>

          <p className="mt-1 text-muted-foreground">
            Overview of your products and feedback
          </p>
        </div>

        <Button asChild>
          <Link href="/dashboard/products">
            Manage Products
          </Link>
        </Button>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Feedback"
          value={dashboard.totalFeedback}
          icon={MessageSquare}
          trend={{
            value: dashboard.feedbackTrend,
            label: "vs last month",
          }}
        />

        <StatsCard
          title="Average Rating"
          value={`${dashboard.averageRating.toFixed(1)} / 5`}
          icon={Star}
          trend={{
            value: dashboard.ratingTrend,
            label: "vs last month",
          }}
        />

        <StatsCard
          title="Unique Users"
          value={dashboard.uniqueUsers}
          icon={Users}
          subtitle="Across all submissions"
        />

        <StatsCard
          title="5-Star Rate"
          value={`${dashboard.fiveStarPercentage.toFixed(1)}%`}
          icon={TrendingUp}
          trend={{
            value: dashboard.fiveStarTrend,
            label: "vs last month",
          }}
        />

        <StatsCard
          title="Products"
          value={dashboard.totalProducts}
          icon={Package}
          subtitle="Active products"
        />
      </div>

      <div className="mb-8">
        <RatingChart
          distribution={dashboard.ratingDistribution ?? {}}
        />
      </div>

      {hasFeedback ? (
        <FeedbackTable feedback={dashboard.feedback} />
      ) : (
        <div className="rounded-lg border bg-card p-8 text-center">
          <h3 className="text-lg font-semibold">
            No Feedback Yet
          </h3>

          <p className="mt-2 text-muted-foreground">
            Feedback submissions will appear here once users start sharing their thoughts.
          </p>
        </div>
      )}
    </div>
  );
}
