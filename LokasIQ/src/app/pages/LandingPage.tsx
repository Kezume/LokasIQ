import React from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  MapPin,
  Target,
  TrendingUp,
  CheckCircle,
  Star,
  ArrowRight,
  BarChart3,
  FileText,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { testimonials, pricingPlans } from '../data/mockData';
import { useTranslation } from '../hooks/useTranslation';

const LandingPage = () => {
  const { t, language } = useTranslation();

  const formatPrice = (price: number | null) => {
    if (price === null) return t('contactSales');
    return new Intl.NumberFormat(language === 'id' ? 'id-ID' : 'en-US', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getTranslatedPlan = (plan: any) => {
    // Remove spaces from plan name to match translation keys (e.g. "Free Trial" -> "FreeTrial")
    const planName = plan.name || '';
    const planKey = planName.replace(/\s+/g, '');
    
    return {
      ...plan,
      name: t(`plan${planKey}` as any),
      description: t(`plan${planKey}Desc` as any),
      cta: t(`plan${planKey}Cta` as any),
      features: plan.features.map((_: any, idx: number) => t(`plan${planKey}Feat${idx + 1}` as any))
    };
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-border sticky top-0 bg-white/95 backdrop-blur-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2">
              <MapPin className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold text-foreground">LokasIQ</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/app" className="text-foreground hover:text-primary transition-colors font-medium">
                {t('dashboard')}
              </Link>
              <Button asChild className="rounded-xl shadow-sm">
                <Link to="/app/analisis-baru">{t('startAnalysis')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-secondary">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1765219212909-791445ca4887?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }} />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-white"
            >
              <Badge className="mb-4 bg-primary/20 text-primary border-primary/30 py-1.5 px-3 rounded-full">
                {t('landingBadge')}
              </Badge>
              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold mb-6 leading-tight text-white">
                {t('landingHeroTitle')}
              </h1>
              <p className="text-xl lg:text-2xl mb-8 text-slate-300">
                {t('landingHeroSubtitle')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                   size="lg"
                   className="bg-primary hover:bg-primary/90 text-primary-foreground border-0 rounded-xl shadow-lg shadow-primary/20"
                   asChild
                 >
                   <Link to="/app/analisis-baru">
                     {t('landingHeroCta')}
                     <ArrowRight className="ml-2 w-5 h-5" />
                   </Link>
                 </Button>
                 <Button
                   size="lg"
                   variant="outline"
                   className="bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white rounded-xl"
                   asChild
                 >
                   <a href="#cara-kerja">{t('landingHeroDemo')}</a>
                 </Button>
               </div>
               <div className="mt-8 flex items-center gap-6">
                 <div className="flex items-center gap-2">
                   <CheckCircle className="w-5 h-5 text-secondary" />
                   <span className="text-sm">{t('noCardRequired')}</span>
                 </div>
                 <div className="flex items-center gap-2">
                   <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                   <span className="text-sm">{t('userRating')}</span>
                 </div>
               </div>
             </motion.div>
             <motion.div
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               transition={{ duration: 0.6, delay: 0.2 }}
               className="hidden lg:block"
             >
               <div className="relative">
                 <img
                   src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080"
                   alt="Dashboard Analytics"
                   className="rounded-2xl shadow-2xl border-4 border-white/20"
                 />
                 <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl">
                   <div className="flex items-center gap-3">
                     <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center">
                       <TrendingUp className="w-6 h-6 text-white" />
                     </div>
                     <div>
                       <p className="text-sm text-muted-foreground">{t('totalAnalysis')}</p>
                       <p className="text-2xl font-bold text-primary">12,458+</p>
                     </div>
                   </div>
                 </div>
               </div>
             </motion.div>
           </div>
         </div>
       </section>
 
       {/* Cara Kerja Section */}
       <section id="cara-kerja" className="py-20 bg-muted">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             className="text-center mb-16"
           >
             <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
               {t('howItWorksTitle')}
             </h2>
             <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
               {t('howItWorksSubtitle')}
             </p>
           </motion.div>
 
           <div className="grid md:grid-cols-3 gap-8">
             {[
               {
                 step: '01',
                 title: t('howStep1Title'),
                 description: t('howStep1Desc'),
                 icon: MapPin,
                 image: 'https://images.unsplash.com/photo-1765219212909-791445ca4887?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
               },
               {
                 step: '02',
                 title: t('howStep2Title'),
                 description: t('howStep2Desc'),
                 icon: BarChart3,
                 image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
               },
               {
                 step: '03',
                 title: t('howStep3Title'),
                 description: t('howStep3Desc'),
                 icon: FileText,
                 image: 'https://images.unsplash.com/photo-1762427354251-f008b64dbc32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
               },
             ].map((item, index) => (
               <motion.div
                 key={index}
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: index * 0.2 }}
               >
                 <Card className="p-6 h-full hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-2xl border border-slate-100 bg-white dark:bg-slate-900">
                   <div className="relative mb-4">
                     <img
                       src={item.image}
                       alt={item.title}
                       className="w-full h-48 object-cover rounded-xl"
                     />
                     <div className="absolute -top-3 -left-3 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold shadow-lg shadow-primary/20">
                       {item.step}
                     </div>
                   </div>
                   <div className="flex items-center gap-3 mb-3">
                     <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                       <item.icon className="w-5 h-5 text-primary" />
                     </div>
                     <h3 className="text-xl font-bold">{item.title}</h3>
                   </div>
                   <p className="text-muted-foreground">{item.description}</p>
                 </Card>
               </motion.div>
             ))}
           </div>
         </div>
       </section>
 
       {/* Pricing Section */}
       <section id="harga" className="py-20 bg-white dark:bg-slate-950">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             className="text-center mb-16"
           >
             <h2 className="text-3xl lg:text-4xl font-bold text-primary mb-4">
               {t('choosePlanTitle')}
             </h2>
             <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
               {t('choosePlanSubtitle')}
             </p>
           </motion.div>
 
           <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
             {pricingPlans.map((rawPlan, index) => {
               const plan = getTranslatedPlan(rawPlan);
               return (
                 <motion.div
                   key={index}
                   initial={{ opacity: 0, y: 20 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: index * 0.1 }}
                 >
                   <Card
                     className={`p-8 h-full flex flex-col relative rounded-3xl transition-transform hover:-translate-y-1 duration-300 ${
                       plan.highlighted
                         ? 'border-2 border-primary shadow-2xl shadow-primary/10'
                         : 'border border-slate-200 dark:border-slate-800'
                     }`}
                   >
                     {plan.badge && (
                       <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground font-medium px-4 py-1 rounded-full">
                         {plan.badge}
                       </Badge>
                     )}
                     <div className="mb-6">
                       <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                       <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>
                       <div className="flex items-baseline gap-2">
                         <span className="text-3xl font-bold text-primary">
                           {formatPrice(plan.price)}
                         </span>
                         {plan.period && (
                           <span className="text-muted-foreground">/ {t('monthly').toLowerCase()}</span>
                         )}
                       </div>
                     </div>
 
                     <ul className="space-y-3 mb-6 flex-1">
                       {plan.features.map((feature: string, idx: number) => (
                         <li key={idx} className="flex items-start gap-3">
                           <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                           <span className="text-sm text-slate-600 dark:text-slate-400">{feature}</span>
                         </li>
                       ))}
                     </ul>
 
                     <Button
                       className={`rounded-xl h-12 font-medium ${
                         plan.highlighted
                           ? 'bg-primary hover:bg-primary/90 text-white w-full shadow-lg shadow-primary/20'
                           : 'w-full text-foreground hover:bg-slate-50'
                       }`}
                       variant={plan.highlighted ? 'default' : 'outline'}
                       asChild
                     >
                       <Link to="/app/analisis-baru">{plan.cta}</Link>
                     </Button>
                   </Card>
                 </motion.div>
               );
             })}
           </div>
         </div>
       </section>
 
       {/* Testimonials Section */}
       <section className="py-20 bg-muted">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             className="text-center mb-16"
           >
             <h2 className="text-3xl lg:text-4xl font-bold text-primary mb-4">
               {t('testimonialsTitle')}
             </h2>
             <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
               {t('testimonialsSubtitle')}
             </p>
           </motion.div>
 
           <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
             {testimonials.map((testimonial, index) => (
               <motion.div
                 key={testimonial.id}
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: index * 0.1 }}
               >
                 <Card className="p-6 h-full dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                   <div className="flex items-center gap-3 mb-4">
                     <img
                       src={testimonial.avatar}
                       alt={testimonial.name}
                       className="w-12 h-12 rounded-full object-cover"
                     />
                     <div>
                       <p className="font-bold">{testimonial.name}</p>
                       <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                     </div>
                   </div>
                   <div className="flex gap-1 mb-3">
                     {[...Array(testimonial.rating)].map((_, i) => (
                       <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                     ))}
                   </div>
                   <p className="text-sm text-muted-foreground">{testimonial.content}</p>
                 </Card>
               </motion.div>
             ))}
           </div>
         </div>
       </section>
 
       {/* CTA Section */}
       <section className="py-20 bg-gradient-to-r from-primary to-secondary text-white">
         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
           >
             <h2 className="text-3xl lg:text-4xl font-bold mb-6">
               {t('finalCtaTitle')}
             </h2>
             <p className="text-xl mb-8 text-white/90">
               {t('finalCtaSubtitle')}
             </p>
             <Button
               size="lg"
               className="bg-white text-primary hover:bg-white/90 rounded-xl"
               asChild
             >
               <Link to="/app/analisis-baru">
                 {t('finalCtaButton')}
                 <ArrowRight className="ml-2 w-5 h-5" />
               </Link>
             </Button>
           </motion.div>
         </div>
       </section>
 
       {/* Footer */}
       <footer className="bg-primary text-white py-12">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="grid md:grid-cols-4 gap-8 mb-8">
             <div>
               <div className="flex items-center gap-2 mb-4">
                 <MapPin className="w-8 h-8 text-secondary" />
                 <span className="text-xl font-bold">LokasIQ</span>
               </div>
               <p className="text-white/70">
                 {t('footerDesc')}
               </p>
             </div>
             <div>
               <h4 className="font-bold mb-4">{t('footerProduct')}</h4>
               <ul className="space-y-2 text-white/70">
                 <li><a href="#" className="hover:text-white">{t('footerFeatures')}</a></li>
                 <li><a href="#harga" className="hover:text-white">{t('billing')}</a></li>
                 <li><a href="#" className="hover:text-white">API</a></li>
               </ul>
             </div>
             <div>
               <h4 className="font-bold mb-4">{t('footerCompany')}</h4>
               <ul className="space-y-2 text-white/70">
                 <li><a href="#" className="hover:text-white">{t('footerAbout')}</a></li>
                 <li><a href="#" className="hover:text-white">Blog</a></li>
                 <li><a href="#" className="hover:text-white">{t('footerCareer')}</a></li>
               </ul>
             </div>
             <div>
               <h4 className="font-bold mb-4">Legal</h4>
               <ul className="space-y-2 text-white/70">
                 <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                 <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                 <li><a href="#" className="hover:text-white">{t('footerContact')}</a></li>
               </ul>
             </div>
           </div>
           <div className="border-t border-white/20 pt-8 text-center text-white/70">
             <p>&copy; 2026 LokasIQ. All rights reserved.</p>
           </div>
         </div>
       </footer>
     </div>
   );
 };
 
 export default LandingPage;
