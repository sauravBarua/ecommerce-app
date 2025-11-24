import { Truck, Award, Tag, Shield } from "lucide-react";

const ServicesSection = () => {
  const services = [
    {
      icon: Truck,
      title: "Free Delivery",
      // description: "Consectetur adipi elit lorem ipsum dolor sit amet.",
    },
    {
      icon: Award,
      title: "Quality Guarantee",
      // description: "Dolor sit amet orem ipsu mcons ectetur adipi elit.",
    },
    {
      icon: Tag,
      title: "Daily Offers",
      // description: "Amet consectetur adipi elit loreme ipsum dolor sit.",
    },
    {
      icon: Shield,
      title: "100% Secure Payment",
      // description: "Rem Lopsum dolor sit amet, consectetur adipi elit.",
    },
  ];
  return (
    <section id="company-services" className="py-1 lg:py-2 w-full">
      <div className="w-[80%] mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {" "}
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <div key={index} className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <IconComponent className="h-6 w-6 text-gray-700" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 uppercase">
                    {service.title}
                  </h3>
                  {/* <p className="text-gray-600 text-sm leading-relaxed">
                    {service.description}
                  </p> */}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
