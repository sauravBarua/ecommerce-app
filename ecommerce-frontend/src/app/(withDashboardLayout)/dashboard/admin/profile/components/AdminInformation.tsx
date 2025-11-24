import { Card, CardContent } from "@/components/ui/card";
import { User, Mail, MapPin, Phone, Shield } from "lucide-react";

interface AdminData {
  name?: string;
  email?: string;
  address?: string;
  contactNumber?: string;
  role?: string;
}

interface AdminInformationProps {
  data?: AdminData;
}

const AdminInformation = ({ data }: AdminInformationProps) => {
  const informationItems = [
    {
      label: "Name",
      value: data?.name || "Not provided",
      icon: User,
    },
    {
      label: "Email",
      value: data?.email || "Not provided",
      icon: Mail,
    },
    {
      label: "Role",
      value: data?.role?.toUpperCase() || "ADMIN",
      icon: Shield,
    },
    {
      label: "Address",
      value: data?.address || "Not provided",
      icon: MapPin,
    },
    {
      label: "Contact Number",
      value: data?.contactNumber || "Not provided",
      icon: Phone,
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Shield className="h-6 w-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Admin Information
          </h2>
          <p className="text-sm text-gray-600">
            Administrative account details and contact information
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {informationItems.map((item, index) => {
          const IconComponent = item.icon;
          const isRole = item.label === "Role";

          return (
            <Card
              key={index}
              className={`border-2 transition-all duration-200 hover:shadow-md ${
                isRole
                  ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200"
                  : "bg-gray-50 border-gray-200 hover:border-gray-300"
              }`}
            >
              <CardContent className="p-5">
                <div className="flex items-start space-x-4">
                  <div
                    className={`p-2 rounded-lg ${
                      isRole ? "bg-blue-100" : "bg-white shadow-sm"
                    }`}
                  >
                    <IconComponent
                      className={`h-5 w-5 ${
                        isRole ? "text-blue-600" : "text-gray-600"
                      } flex-shrink-0`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      {item.label}
                    </p>
                    <p
                      className={`text-sm font-semibold break-words ${
                        isRole ? "text-blue-700" : "text-gray-900"
                      }`}
                    >
                      {item.value}
                      {isRole && (
                        <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-600 text-white">
                          ● Active
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default AdminInformation;
