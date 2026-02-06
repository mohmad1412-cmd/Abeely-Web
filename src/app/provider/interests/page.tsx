"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/components/Providers";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  Loader2,
  MapPin,
  Minus,
  Save,
  Search,
  Tag,
  X,
} from "lucide-react";
import type { Database } from "@/types/database";

declare global {
  interface Window {
    google: any;
  }
}

type Category = Database["public"]["Tables"]["categories"]["Row"];

interface CategoryGroup {
  main: string;
  categories: Category[];
  isExpanded: boolean;
}

const saudiCities = [
  "الرياض",
  "جدة",
  "مكة المكرمة",
  "المدينة المنورة",
  "الدمام",
  "الخبر",
  "الظهران",
  "الأحساء",
  "الطائف",
  "بريدة",
  "تبوك",
  "خميس مشيط",
  "أبها",
  "نجران",
  "جازان",
  "ينبع",
  "حائل",
  "الجبيل",
  "القطيف",
  "الخرج",
  "عرعر",
  "سكاكا",
  "الباحة",
];

export default function ProviderInterestsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryGroups, setCategoryGroups] = useState<CategoryGroup[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [categorySearch, setCategorySearch] = useState("");
  const [citySearch, setCitySearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (profile) {
      setSelectedCategories(profile.interested_categories || []);
      setSelectedCities(profile.interested_cities || []);
    }
  }, [profile]);

  useEffect(() => {
    if (categories.length > 0) {
      const grouped = categories.reduce((acc, cat) => {
        const main = cat.main_ar || "أخرى";
        if (!acc[main]) acc[main] = [];
        acc[main].push(cat);
        return acc;
      }, {} as Record<string, Category[]>);

      const groups: CategoryGroup[] = Object.entries(grouped).map((
        [main, cats],
      ) => ({
        main,
        categories: cats,
        isExpanded: false,
      }));

      setCategoryGroups(groups);
    }
  }, [categories]);

  // Google Maps Autocomplete
  useEffect(() => {
    const initGoogleMaps = () => {
      const input = document.getElementById(
        "google-maps-autocomplete",
      ) as HTMLInputElement;
      if (!input || !window.google?.maps?.places) return;

      const autocomplete = new window.google.maps.places.Autocomplete(input, {
        types: ["(cities)"],
        componentRestrictions: { country: "sa" },
        fields: ["name", "address_components"],
      });

      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();
        if (place?.name) {
          let cityName = place.name;
          // Try to get Arabic name
          if (place.address_components) {
            const cityComponent = place.address_components.find(
              (component: any) => component.types.includes("locality"),
            );
            if (cityComponent) {
              cityName = cityComponent.long_name;
            }
          }
          addCity(cityName);
          input.value = "";
        }
      });
    };

    // Load Google Maps if not already loaded
    if (window.google?.maps?.places) {
      initGoogleMaps();
    } else {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (apiKey) {
        const script = document.createElement("script");
        script.src =
          `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&language=ar&region=SA`;
        script.async = true;
        script.defer = true;
        script.onload = initGoogleMaps;
        document.head.appendChild(script);
      }
    }
  }, [selectedCities]);

  const addCity = (city: string) => {
    if (!selectedCities.includes(city)) {
      setSelectedCities((prev) => [...prev, city]);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await supabase
        .from("categories")
        .select("*")
        .order("main_ar");

      if (data) setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      await supabase
        .from("profiles")
        .update({
          interested_categories: selectedCategories,
          interested_cities: selectedCities,
        } as any)
        .eq("id", user.id);

      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Error saving interests:", error);
    } finally {
      setSaving(false);
    }
  };

  const toggleAccordion = (index: number) => {
    setCategoryGroups((prev) =>
      prev.map((group, i) => ({
        ...group,
        isExpanded: i === index ? !group.isExpanded : group.isExpanded,
      }))
    );
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((c) => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const toggleMainCategory = (group: CategoryGroup) => {
    const groupCategoryIds = group.categories.map((c) => c.id);
    const allSelected = groupCategoryIds.every((id) =>
      selectedCategories.includes(id)
    );

    if (allSelected) {
      setSelectedCategories((prev) =>
        prev.filter((id) => !groupCategoryIds.includes(id))
      );
    } else {
      setSelectedCategories((prev) => {
        const newSelected = [...prev];
        groupCategoryIds.forEach((id) => {
          if (!newSelected.includes(id)) {
            newSelected.push(id);
          }
        });
        return newSelected;
      });
    }
  };

  const getMainCategoryStatus = (
    group: CategoryGroup,
  ): "all" | "some" | "none" => {
    const groupCategoryIds = group.categories.map((c) => c.id);
    const selectedCount =
      groupCategoryIds.filter((id) => selectedCategories.includes(id)).length;

    if (selectedCount === 0) return "none";
    if (selectedCount === groupCategoryIds.length) return "all";
    return "some";
  };

  const toggleCity = (city: string) => {
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  const filteredGroups = categoryGroups.filter((group) =>
    group.main.includes(categorySearch) ||
    group.categories.some((cat) =>
      cat.label.toLowerCase().includes(categorySearch.toLowerCase())
    )
  );

  const filteredCities = saudiCities.filter((city) =>
    city.includes(citySearch)
  );

  if (loading) {
    return (
      <DashboardLayout role="provider">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="provider">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold mb-2">اهتماماتي</h1>
            <p className="text-foreground/70">
              حدد الفئات والمدن التي تهمك لاستلام الطلبات المناسبة
            </p>
          </div>
          <Button onClick={handleSave} isLoading={saving}>
            {saved
              ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  تم الحفظ
                </>
              )
              : (
                <>
                  <Save className="w-4 h-4" />
                  حفظ التغييرات
                </>
              )}
          </Button>
        </motion.div>

        <div className="flex flex-wrap gap-2">
          {selectedCategories.length > 0 && (
            <Badge variant="info">
              {selectedCategories.length} فئة محددة
            </Badge>
          )}
          {selectedCities.length > 0 && (
            <Badge variant="info">
              {selectedCities.length} مدينة محددة
            </Badge>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-primary-400" />
                  الفئات ({selectedCategories.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative mb-4">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/50" />
                  <input
                    type="text"
                    placeholder="ابحث عن فئة..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 rounded-xl glass text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  />
                </div>

                <div className="max-h-[500px] overflow-y-auto scrollbar-thin space-y-2">
                  {filteredGroups.map((group, index) => {
                    const status = getMainCategoryStatus(group);

                    return (
                      <div
                        key={group.main}
                        className="border border-white/10 rounded-xl overflow-hidden"
                      >
                        <button
                          onClick={() => toggleAccordion(index)}
                          className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleMainCategory(group);
                              }}
                              className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                                status === "all"
                                  ? "bg-primary-500 border-primary-500 text-white"
                                  : status === "some"
                                  ? "bg-primary-500/50 border-primary-500 text-white"
                                  : "border-white/30 hover:border-primary-500"
                              }`}
                            >
                              {status === "all" && (
                                <Check className="w-4 h-4" />
                              )}
                              {status === "some" && (
                                <Minus className="w-4 h-4" />
                              )}
                            </button>
                            <span className="font-medium">{group.main}</span>
                            <span className="text-sm text-foreground/50">
                              ({group.categories.filter((c) =>
                                selectedCategories.includes(c.id)
                              ).length}/{group.categories.length})
                            </span>
                          </div>
                          <motion.div
                            animate={{ rotate: group.isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown className="w-5 h-5 text-foreground/50" />
                          </motion.div>
                        </button>

                        <AnimatePresence>
                          {group.isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {group.categories.map((cat) => (
                                  <button
                                    key={cat.id}
                                    onClick={() => toggleCategory(cat.id)}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all text-right ${
                                      selectedCategories.includes(cat.id)
                                        ? "bg-primary-500/20 text-primary-400 border border-primary-500/30"
                                        : "bg-white/5 hover:bg-white/10 border border-transparent"
                                    }`}
                                  >
                                    <div
                                      className={`w-5 h-5 rounded flex-shrink-0 flex items-center justify-center border ${
                                        selectedCategories.includes(cat.id)
                                          ? "bg-primary-500 border-primary-500 text-white"
                                          : "border-white/30"
                                      }`}
                                    >
                                      {selectedCategories.includes(cat.id) && (
                                        <Check className="w-3 h-3" />
                                      )}
                                    </div>
                                    <span className="truncate">
                                      {cat.emoji} {cat.label}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-accent-400" />
                  المدن ({selectedCities.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Google Maps Autocomplete for custom cities */}
                <div className="mb-4">
                  <p className="text-sm text-foreground/60 mb-2">
                    أضف مدينة من الخريطة:
                  </p>
                  <div className="relative">
                    <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/50" />
                    <input
                      type="text"
                      id="google-maps-autocomplete"
                      placeholder="ابحث عن مدينة في السعودية..."
                      className="w-full pr-10 pl-4 py-3 rounded-xl glass text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-accent-500/50"
                      dir="rtl"
                    />
                  </div>
                </div>

                {/* Selected Cities */}
                {selectedCities.length > 0 && (
                  <div className="mb-4 pb-4 border-b border-white/10">
                    <p className="text-sm text-foreground/60 mb-2">
                      المدن المحددة:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedCities.map((city) => (
                        <button
                          key={city}
                          onClick={() => toggleCity(city)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-accent-500/20 text-accent-400 border border-accent-500/30 text-sm hover:bg-accent-500/30 transition-colors"
                        >
                          {city}
                          <X className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Select: Saudi Cities */}
                <div className="mb-4">
                  <p className="text-sm text-foreground/60 mb-2">
                    أو اختر من المدن الشائعة:
                  </p>
                  <div className="relative mb-2">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/50" />
                    <input
                      type="text"
                      placeholder="فلترة..."
                      value={citySearch}
                      onChange={(e) => setCitySearch(e.target.value)}
                      className="w-full pr-9 pl-3 py-2 rounded-lg glass text-sm text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto scrollbar-thin">
                  {filteredCities.map((city) => (
                    <button
                      key={city}
                      onClick={() => toggleCity(city)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all ${
                        selectedCities.includes(city)
                          ? "bg-accent-500 text-white"
                          : "glass hover:bg-white/10"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded flex-shrink-0 flex items-center justify-center border ${
                          selectedCities.includes(city)
                            ? "bg-white/20 border-white/50"
                            : "border-white/30"
                        }`}
                      >
                        {selectedCities.includes(city) && (
                          <Check className="w-3 h-3" />
                        )}
                      </div>
                      {city}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
