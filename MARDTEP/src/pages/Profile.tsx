import { User, Mail, GraduationCap, BookOpen, Calendar, Building2, QrCode } from "lucide-react";
import { useAppStore } from "../store/useAppStore";

export default function Profile() {
  const { user } = useAppStore();

  const userInfo = {
    name: user?.name || "张三",
    studentId: user?.student_id || "2021001001",
    school: user?.school || "清华大学",
    major: user?.major || "计算机科学与技术",
    grade: user?.grade || "2021级",
    email: user?.email || "zhangsan@example.com",
    qrCodeUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=QR%20code%20for%20adding%20friend%20${user?.email}&image_size=square`,
  };

  const infoItems = [
    { icon: Building2, label: "学校", value: userInfo.school },
    { icon: BookOpen, label: "专业", value: userInfo.major },
    { icon: Calendar, label: "年级", value: userInfo.grade },
    { icon: Mail, label: "邮箱", value: userInfo.email },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-ink-100 shadow-sm overflow-hidden">
          <div className="h-32 bg-gradient-to-br from-brand-600 via-cyber-500 to-violet-500 relative">
            <div className="absolute -bottom-16 left-8">
              <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-lg bg-gradient-to-br from-brand-500 to-cyber-500 flex items-center justify-center">
                <User className="w-16 h-16 text-white" />
              </div>
            </div>
          </div>
          <div className="pt-20 px-6 pb-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-ink-800">{userInfo.name}</h1>
                <p className="text-sm text-ink-500 mt-1">
                  <GraduationCap className="w-4 h-4 inline-block mr-1" />
                  {userInfo.studentId}
                </p>
              </div>
              <span className="px-3 py-1 bg-brand-50 text-brand-600 text-xs font-medium rounded-full">
                学生
              </span>
            </div>
            <div className="space-y-4">
              {infoItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-ink-50 hover:bg-ink-100 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-brand-600" />
                    </div>
                    <div>
                      <div className="text-xs text-ink-400">{item.label}</div>
                      <div className="text-sm font-medium text-ink-700">{item.value}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-ink-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink-800">扫码添加好友</h2>
              <p className="text-xs text-ink-400">二维码包含您的个人信息</p>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-64 h-64 rounded-2xl border-2 border-ink-100 p-4 bg-white shadow-inner">
              <img
                src={userInfo.qrCodeUrl}
                alt="二维码"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <p className="mt-4 text-sm text-ink-500 text-center">
              其他用户扫描此二维码即可添加您为好友
            </p>
            <div className="mt-4 flex items-center gap-2 px-4 py-2 bg-ink-50 rounded-lg">
              <span className="text-xs text-ink-400">您的好友码：</span>
              <span className="text-sm font-mono font-semibold text-brand-600">
                {userInfo.studentId.slice(-6)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-2xl border border-ink-100 shadow-sm p-6">
        <h2 className="text-lg font-bold text-ink-800 mb-4">基本信息</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-ink-50">
            <div className="text-2xl font-bold text-brand-600">3</div>
            <div className="text-xs text-ink-400 mt-1">训练次数</div>
          </div>
          <div className="p-4 rounded-xl bg-ink-50">
            <div className="text-2xl font-bold text-emerald-600">84</div>
            <div className="text-xs text-ink-400 mt-1">平均评分</div>
          </div>
          <div className="p-4 rounded-xl bg-ink-50">
            <div className="text-2xl font-bold text-violet-600">12</div>
            <div className="text-xs text-ink-400 mt-1">知识库文档</div>
          </div>
        </div>
      </div>
    </div>
  );
}
