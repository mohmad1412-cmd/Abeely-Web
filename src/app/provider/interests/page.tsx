'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/components/Providers';
import { motion } from 'framer-motion';
import { 
  Tag,
  MapPin,
  Search,
  X,
  Save,
  Loader2,
  CheckCircle
} from 'lucide-react';
import type { Database } from '@/types/database';

type Category = Database['public']['Tables']['categories']['Row'];

const saudiCities = [
  'الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام',
  'الخبر', 'الظهران', 'الأحساء', 'الطائف', 'بريدة', 'تبوك',
  'خميس مشيط', 'أبها', 'نجران', 'جازان', 'ينبع', 'حائل',
  'الجبيل', 'القطيف', 'الخرج', 'عرعر', 'سكاكا', 'الباحة'
];

export default function ProviderInterestsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [categorySearch, setCategorySearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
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

  const fetchCategories = async () => {
    try {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('main_ar')
        .limit(200);

      if (data) setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      await supabase
        .from('profiles')
        .update({
          interested_categories: selectedCategories,
          interested_cities: selectedCities,
        })
        .eq('id', user.id);

      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving interests:', error);
    } finally {
      setSaving(false);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const toggleCity = (city: string) => {
    setSelectedCities(prev =>
      prev.includes(city)
        ? prev.filter(c => c !== city)
        : [...prev, city]
    );
  };

  const filteredCategories = categories.filter(cat =>
    cat.label.toLowerCase().includes(categorySearch.toLowerCase()) ||
    cat.main_ar.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredCities = saudiCities.filter(city =>
    city.includes(citySearch)
  );

  const groupedCategories = filteredCategories.reduce((acc, cat) => {
    const main = cat.main_ar || 'أخرى';
    if (!acc[main]) acc[main] = [];
    acc[main].push(cat);
    return acc;
  }, {} as Record<string, Category[]>);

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
            {saved ? (
              <>
                <CheckCircle className="w-4 h-4" />
                تم الحفظ
              </>
            ) : (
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
              {selectedCategories.length} فئة
            </Badge>
          )}
          {selectedCities.length > 0 && (
            <Badge variant="info">
              {selectedCities.length} مدينة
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

                {selectedCategories.length > 0 && (
                  <div className="mb-4 pb-4 border-b border-white/10">
                    <p className="text-sm text-foreground/60 mb-2">المحددة:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedCategories.map((catId) => {
                        const cat = categories.find(c => c.id === catId);
                        return (
                          <button
                            key={catId}
                            onClick={() => toggleCategory(catId)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary-500/20 text-primary-400 border border-primary-500/30 text-sm"
                          >
                            {cat?.emoji} {cat?.label}
                            <X className="w-3 h-3" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="max-h-[400px] overflow-y-auto scrollbar-thin space-y-4">
                  {Object.entries(groupedCategories).map(([main, cats]) => (
                    <div key={main}>
                      <p className="text-sm font-medium text-foreground/70 mb-2">{main}</p>
                      <div className="flex flex-wrap gap-2">
                        {cats.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => toggleCategory(cat.id)}
                            className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                              selectedCategories.includes(cat.id)
                                ? 'bg-primary-500 text-white'
                                : 'glass hover:bg-white/10'
                            }`}
                          >
                            {cat.emoji} {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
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
                <div className="relative mb-4">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/50" />
                  <input
                    type="text"
                    placeholder="ابحث عن مدينة..."
                    value={citySearch}
                    onChange={(e) => setCitySearch(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 rounded-xl glass text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  />
                </div>

                {selectedCities.length > 0 && (
                  <div className="mb-4 pb-4 border-b border-white/10">
                    <p className="text-sm text-foreground/60 mb-2">المحددة:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedCities.map((city) => (
                        <button
                          key={city}
                          onClick={() => toggleCity(city)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-accent-500/20 text-accent-400 border border-accent-500/30 text-sm"
                        >
                          {city}
                          <X className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {filteredCities.map((city) => (
                    <button
                      key={city}
                      onClick={() => toggleCity(city)}
                      className={`px-3 py-2 rounded-xl text-sm transition-all ${
                        selectedCities.includes(city)
                          ? 'bg-accent-500 text-white'
                          : 'glass hover:bg-white/10'
                      }`}
                    >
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
