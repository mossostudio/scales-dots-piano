import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";
import { useLang } from "@/components/scales/i18n";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { lang } = useLang();
  const zh = lang === "zh";

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#f5f0e8]">
      <Card className="w-full max-w-lg mx-4 shadow-lg border border-[#ded7ca] bg-[#fffcf7]">
        <CardContent className="pt-8 pb-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-100 rounded-full animate-pulse" />
              <AlertCircle className="relative h-16 w-16 text-red-500" />
            </div>
          </div>

          <h1 className="text-4xl font-bold text-[#2c2c2c] mb-2">404</h1>

          <h2 className="text-xl font-semibold text-[#4d463a] mb-4">
            {zh ? "找不到頁面" : "Page Not Found"}
          </h2>

          <p className="text-[#70695d] mb-8 leading-relaxed">
            {zh
              ? <>抱歉，你所尋找的頁面不存在。<br />它可能已被移動或刪除。</>
              : <>Sorry, the page you are looking for doesn't exist.<br />It may have been moved or deleted.</>}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={handleGoHome}
              className="bg-[#2c2c2c] hover:bg-[#444239] text-white px-6 py-2.5 rounded-full transition-all duration-200"
            >
              <Home className="w-4 h-4 mr-2" />
              {zh ? "返回首頁" : "Go Home"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
