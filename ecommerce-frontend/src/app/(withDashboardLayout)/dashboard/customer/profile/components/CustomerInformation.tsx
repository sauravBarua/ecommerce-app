import { Card, CardContent } from "@/components/ui/card";
import { User, Mail, MapPin, Phone, UserCheck } from "lucide-react";

interface CustomerData {
  name?: string;
  email?: string;
  contactNumber?: string;
  role?: string;
  Address?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
}

interface CustomerInformationProps {
  data?: CustomerData;
}

const CustomerInformation = ({ data }: CustomerInformationProps) => {
  // Format address from nested Address object
  const formatAddress = () => {
    const address = data?.Address;
    if (!address) return "Not provided";

    const parts = [
      address.street,
      address.city,
      address.state,
      address.postalCode,
      address.country,
    ].filter(Boolean);

    return parts.length > 0 ? parts.join(", ") : "Not provided";
  };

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
      label: "Account Type",
      value: data?.role?.toUpperCase() || "CUSTOMER",
      icon: UserCheck,
    },
    {
      label: "Contact Number",
      value: data?.contactNumber || "Not provided",
      icon: Phone,
    },
    {
      label: "Address",
      value: formatAddress(),
      icon: MapPin,
      fullWidth: true,
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-green-100 rounded-lg">
          <UserCheck className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Personal Information
          </h2>
          <p className="text-sm text-gray-600">
            Your account details and contact information
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {informationItems.map((item, index) => {
          const IconComponent = item.icon;
          const isAccountType = item.label === "Account Type";
          const isFullWidth = item.fullWidth;

          return (
            <Card
              key={index}
              className={`border-2 transition-all duration-200 hover:shadow-md ${
                isFullWidth ? "md:col-span-2" : ""
              } ${
                isAccountType
                  ? "bg-gradient-to-r from-green-50 to-emerald-50 border-green-200"
                  : "bg-gray-50 border-gray-200 hover:border-gray-300"
              }`}
            >
              <CardContent className="p-5">
                <div className="flex items-start space-x-4">
                  <div
                    className={`p-2 rounded-lg ${
                      isAccountType ? "bg-green-100" : "bg-white shadow-sm"
                    }`}
                  >
                    <IconComponent
                      className={`h-5 w-5 ${
                        isAccountType ? "text-green-600" : "text-gray-600"
                      } flex-shrink-0`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      {item.label}
                    </p>
                    <p
                      className={`text-sm font-semibold break-words ${
                        isAccountType ? "text-green-700" : "text-gray-900"
                      }`}
                    >
                      {item.value}
                      {isAccountType && (
                        <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-600 text-white">
                          ● Verified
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

export default CustomerInformation;
