import { Button } from "./../components/ui/Button";
import resumeIcon from "./../assets/icons8-resume-300.png";
import { mockCvs } from "../data/mockCvs.js";
import { CvCard } from "../components/CvCard";
import { Link } from "react-router";
export const DashboardPage = () => {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-8 flex-1">
          <h1 className="text-4xl md:text-6xl font-bold text-text-main">
            السير الذاتية الخاصة بي
          </h1>
          <p className="text-base md:text-lg text-text-muted max-w-2xl">
            ادارة السير الذاتية الخاصة بك, عرضها, ومشاركتها بسهولة
          </p>
          <Button className="w-full!  max-w-50!-lg!">
            <Link to="/">+ إضافة CV جديد</Link>
          </Button>
        </div>
        <img src={resumeIcon} alt="" className="" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mockCvs.map((cv) => (
          <CvCard key={cv.id} cv={cv} />
        ))}
      </div>
    </div>
  );
};
