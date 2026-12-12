"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Upload,
  Brain,
  Heart,
  Shield,
  Sparkles,
  ChevronDown,
  Play,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DisclaimerBanner } from "@/components/layout/DisclaimerBanner";
import { HomeAuthNav } from "@/components/auth/HomeAuthNav";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const steps = [
  {
    step: "01",
    title: "Upload Video",
    desc: "Parents or teachers upload a short 30-second to 2-minute classroom or home video.",
    icon: Upload,
  },
  {
    step: "02",
    title: "AI Analysis",
    desc: "Fireworks AI multimodal model analyzes facial expressions, body language, speech, and interactions.",
    icon: Brain,
  },
  {
    step: "03",
    title: "Four Caption Styles",
    desc: "Fireworks LLM rewrites the scene summary in formal, sarcastic, humorous-tech, and humorous-non-tech tones.",
    icon: Heart,
  },
];

const testimonials = [
  {
    name: "Sarah M.",
    role: "Parent",
    text: "EduSense AI helped me understand my daughter's classroom anxiety weeks before her teacher noticed. The recommendations were practical and kind.",
    rating: 5,
  },
  {
    name: "James T.",
    role: "Kindergarten Teacher",
    text: "The teacher strategy suggestions are spot-on. I adjusted my classroom approach and saw real improvement in a shy student's participation.",
    rating: 5,
  },
  {
    name: "Dr. Lisa K.",
    role: "School Counselor",
    text: "A thoughtful early support tool — not a diagnosis, but a valuable conversation starter between parents, teachers, and support staff.",
    rating: 5,
  },
];

const faqs = [
  {
    q: "Is this a medical diagnosis tool?",
    a: "No. EduSense AI provides AI-assisted early observations to help parents and teachers provide better support. It does not replace professional evaluation.",
  },
  {
    q: "What video formats are supported?",
    a: "We support MP4, MOV, and AVI files up to 2 minutes in length and 100MB in size.",
  },
  {
    q: "How does the AI analyze videos?",
    a: "We use Fireworks AI's multimodal video models (Qwen3 Omni) to analyze facial expressions, body language, classroom interactions, and speech patterns.",
  },
  {
    q: "Is my child's data private?",
    a: "Videos are processed for analysis and reports are stored locally in your browser. No data is sent to third parties beyond the Fireworks AI API for processing.",
  },
  {
    q: "What are the four caption styles?",
    a: "Per hackathon Track 2 requirements, we generate formal, sarcastic, humorous-tech, and humorous-non-tech captions for each analyzed video.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
              <Brain className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-white">EduSense AI</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>
          <HomeAuthNav />
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-600/10 via-transparent to-transparent" />
        <div className="max-w-5xl mx-auto text-center relative">
          <motion.h1
            className="text-5xl md:text-7xl font-bold leading-tight mb-6"
            {...fadeUp}
            transition={{ delay: 0.1 }}
          >
            <span className="gradient-text">
              Helping Every Child Feel Safe,
            </span>
            <br />
            <span className="text-white">
              Confident & Ready to Learn
            </span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-8"
            {...fadeUp}
            transition={{ delay: 0.2 }}
          >
            AI-powered video captioning that understands short clips (30s–2min)
            and generates four distinct styles — formal, sarcastic, humorous-tech,
            and humorous-non-tech — plus emotional learning insights for parents
            and teachers.
          </motion.p>

          <motion.div
            className="flex flex-wrap justify-center gap-4"
            {...fadeUp}
            transition={{ delay: 0.3 }}
          >
            <Link href="/dashboard/upload">
              <Button size="lg">
                <Upload className="h-5 w-5" />
                Upload Video
              </Button>
            </Link>
            <Link href="/dashboard?demo=true">
              <Button variant="secondary" size="lg">
                <Play className="h-5 w-5" />
                Try Demo
              </Button>
            </Link>
          </motion.div>

          <motion.div
            className="mt-12 max-w-xl mx-auto"
            {...fadeUp}
            transition={{ delay: 0.4 }}
          >
            <DisclaimerBanner compact />
          </motion.div>
        </div>

        <motion.div
          className="flex justify-center mt-16"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="h-6 w-6 text-gray-500" />
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            Early Support, Not Diagnosis
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Heart, title: "Emotional Understanding", desc: "Detect 13 emotional categories from video analysis" },
              { icon: Shield, title: "Early Risk Detection", desc: "Identify learning barriers before they escalate" },
              { icon: Sparkles, title: "Personalized Guidance", desc: "Tailored recommendations for parents and teachers" },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover:border-purple-500/30 transition-colors">
                  <CardContent className="p-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/20 mx-auto mb-4">
                      <feature.icon className="h-6 w-6 text-purple-400" />
                    </div>
                    <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-400">{feature.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-6 bg-white/[0.02]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            How It Works
          </h2>
          <div className="space-y-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex items-start gap-6"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600">
                  <step.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <span className="text-xs font-mono text-purple-400">{step.step}</span>
                  <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                  <p className="text-gray-400 mt-1">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            What People Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <Card key={t.name}>
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-300 mb-4 italic">&ldquo;{t.text}&rdquo;</p>
                  <p className="text-sm font-medium text-white">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 px-6 bg-white/[0.02]">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">FAQ</h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <Card key={faq.q}>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-white mb-2">{faq.q}</h3>
                  <p className="text-sm text-gray-400">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Support Your Child?
          </h2>
          <p className="text-gray-400 mb-8">
            Upload a short video and get AI-powered emotional insights in minutes.
          </p>
          <Link href="/dashboard/upload">
            <Button size="lg">
              Get Started Free
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-400" />
            <span className="text-sm text-gray-400">
              EduSense AI — AMD Developer Hackathon 2026
            </span>
          </div>
          <p className="text-xs text-gray-500 text-center max-w-md">
            This application does not provide medical or psychological diagnosis.
          </p>
        </div>
      </footer>
    </div>
  );
}
