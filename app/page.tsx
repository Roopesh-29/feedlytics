
import Link from "next/link";
import {
  BarChart3,
  MessageSquare,
  Zap,
  Shield,
  ArrowRight,
  Star,
  Users,
  Package,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const features = [
  {
    icon: MessageSquare,
    title: "Collect Customer Feedback",
    description:
      "Allow customers to share their experiences, ratings, and suggestions through simple public feedback forms.",
  },
  {
    icon: BarChart3,
    title: "Feedback Analytics",
    description:
      "Understand customer satisfaction with interactive charts, rating distributions, and feedback statistics.",
  },
  {
    icon: Package,
    title: "Product Management",
    description:
      "Create and manage products while providing customers with dedicated pages to submit their feedback.",
  },
  {
    icon: Shield,
    title: "Secure Access",
    description:
      "Role-based authentication ensures that product owners can securely manage their products and feedback.",
  },
];

export default function Landing() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 py-20 sm:py-32">
        <div className="absolute inset-0 -z-10 gradient-primary opacity-[0.03]" />

        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
            <Zap className="h-3.5 w-3.5" />
            Customer Feedback & Analytics Platform
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            Turn customer feedback into{" "}
            <span className="text-gradient">
              actionable insights
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Feedlytics helps businesses collect customer
            feedback, manage products, understand customer
            satisfaction, and make better decisions through
            meaningful analytics.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="gradient-primary border-0 text-primary-foreground shadow-lg shadow-primary/25 hover:opacity-90 px-8"
            >
              <Link href="/products">
                Give Feedback
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg" className="px-8">
              <Link href="/dashboard">
                View Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Everything you need to understand your customers
            </h2>

            <p className="mt-3 text-muted-foreground">
              From collecting customer opinions to analysing
              feedback, manage the entire feedback lifecycle
              in one platform.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3 transition-colors group-hover:bg-primary/15">
                  <Icon className="h-6 w-6 text-primary" />
                </div>

                <h3 className="mb-2 font-semibold">
                  {title}
                </h3>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="border-t border-border px-4 py-20">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Make every customer opinion count
            </h2>

            <p className="mt-4 text-muted-foreground leading-relaxed">
              Customer feedback helps businesses identify
              problems, improve products, and understand what
              their customers really want.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-3">
                <Star className="mt-1 h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-semibold">Understand Ratings</h3>
                  <p className="text-sm text-muted-foreground">
                    Measure customer satisfaction through star ratings.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="mt-1 h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-semibold">Know Your Customers</h3>
                  <p className="text-sm text-muted-foreground">
                    Discover customer opinions and identify common feedback.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <BarChart3 className="mt-1 h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-semibold">Make Better Decisions</h3>
                  <p className="text-sm text-muted-foreground">
                    Use feedback statistics to improve your products.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                Feedback Overview
              </h3>
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>

            <div className="mt-8 space-y-6">
              {[5, 4, 3, 2, 1].map((rating, index) => (
                <div key={rating}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span>{rating} Stars</span>
                    <span className="text-muted-foreground">
                      {["85%", "65%", "40%", "20%", "10%"][index]}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: ["85%", "65%", "40%", "20%", "10%"][index],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-6 text-xs text-muted-foreground">
              Illustrative rating distribution
            </p>
          </div>
        </div>
      </section>

      {/* Call To Action */}
      <section className="border-t border-border px-4 py-20">
        <div className="mx-auto max-w-3xl rounded-3xl gradient-primary p-12 text-center text-primary-foreground">
          <h2 className="text-3xl font-bold">
            Ready to get started?
          </h2>

          <p className="mt-3 opacity-80">
            Start collecting customer feedback and turn
            valuable opinions into meaningful improvements.
          </p>

          <Button
            asChild
            size="lg"
            className="mt-8 bg-card text-foreground hover:bg-card/90 px-8"
          >
            <Link href="/auth">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-4 py-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="gradient-primary rounded-md p-1">
              <BarChart3 className="h-3.5 w-3.5 text-primary-foreground" />
            </div>

            Feedlytics © {new Date().getFullYear()}
          </div>

          <p className="text-xs text-muted-foreground">
            Customer Feedback & Analytics Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
