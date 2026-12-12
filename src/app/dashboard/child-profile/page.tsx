"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, User } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { PageTransition } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/store/useAppStore";
import type { ChildProfile } from "@/types";
import { formatDate } from "@/lib/utils";

const AVATAR_COLORS = [
  "#8b5cf6", "#3b82f6", "#06b6d4", "#22c55e", "#f59e0b", "#ec4899",
];

export default function ChildProfilePage() {
  const { children, activeChildId, addChild, updateChild, deleteChild, setActiveChild, getReportsByChild } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    age: "",
    grade: "",
    school: "",
    knownConcerns: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const child: ChildProfile = {
      id: crypto.randomUUID(),
      name: form.name,
      age: parseInt(form.age, 10),
      grade: form.grade,
      school: form.school,
      knownConcerns: form.knownConcerns
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addChild(child);
    setForm({ name: "", age: "", grade: "", school: "", knownConcerns: "" });
    setShowForm(false);
  };

  return (
    <PageTransition>
      <DashboardHeader
        title="My Child"
        subtitle="Who is this video about?"
      />

      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-gray-400 text-sm">
            {children.length} profile{children.length !== 1 ? "s" : ""}
          </p>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4" />
            Add Child
          </Button>
        </div>

        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader>
                <CardTitle>New Child Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="age">Age</Label>
                    <Input id="age" type="number" required min={3} max={12} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="grade">Grade</Label>
                    <Input id="grade" required value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="mt-1" placeholder="e.g. Kindergarten" />
                  </div>
                  <div>
                    <Label htmlFor="school">School</Label>
                    <Input id="school" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} className="mt-1" />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="concerns">Known Concerns (comma-separated)</Label>
                    <Input id="concerns" value={form.knownConcerns} onChange={(e) => setForm({ ...form, knownConcerns: e.target.value })} className="mt-1" placeholder="e.g. shyness, reading difficulty" />
                  </div>
                  <div className="md:col-span-2 flex gap-3">
                    <Button type="submit">Save Profile</Button>
                    <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {children.length === 0 ? (
          <Card className="border-dashed border-2 border-white/20">
            <CardContent className="flex flex-col items-center py-16 text-center">
              <User className="h-12 w-12 text-gray-500 mb-4" />
              <p className="text-gray-400">No child profiles yet. Add one to get personalized insights.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {children.map((child) => {
              const childReports = getReportsByChild(child.id);
              const isActive = activeChildId === child.id;

              return (
                <motion.div key={child.id} whileHover={{ scale: 1.02 }}>
                  <Card
                    className={`cursor-pointer transition-all ${isActive ? "ring-2 ring-purple-500" : ""}`}
                    onClick={() => setActiveChild(child.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-12 w-12 rounded-full flex items-center justify-center text-white text-lg font-bold"
                            style={{ backgroundColor: child.avatarColor ?? "#8b5cf6" }}
                          >
                            {child.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-white">{child.name}</h3>
                            <p className="text-sm text-gray-400">Age {child.age} • {child.grade}</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteChild(child.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </Button>
                      </div>

                      {child.school && (
                        <p className="text-xs text-gray-500 mt-3">{child.school}</p>
                      )}

                      {child.knownConcerns.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {child.knownConcerns.map((c) => (
                            <span key={c} className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300">
                              {c}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10 text-xs text-gray-400">
                        <span>{childReports.length} report{childReports.length !== 1 ? "s" : ""}</span>
                        <span>Added {formatDate(child.createdAt)}</span>
                      </div>

                      {isActive && (
                        <span className="inline-block mt-2 text-xs font-medium text-purple-400">
                          ✓ Active profile
                        </span>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
