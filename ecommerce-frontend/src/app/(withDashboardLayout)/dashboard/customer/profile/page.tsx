"use client";

import {
  useGetMYProfileQuery,
  useUpdateMYProfileMutation,
} from "@/redux/api/myProfile";
import Image from "next/image";
import React, { useState } from "react";
import { Upload, Edit } from "lucide-react";
import CustomerInformation from "./components/CustomerInformation";
import AutoFileUploader from "@/widgets/forms/AutoFileUploader";
import CustomerProfileUpdateModal from "./components/CustomerProfileUpdateModal";
import { Button } from "@/components/ui/button";

const Profile = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: rawData, isLoading } = useGetMYProfileQuery(undefined);

  // Handle nested data structure
  const profileData = rawData?.data || rawData;
  const profileInfo = profileData?.profileInfo || {};
  const profilePhoto = profileInfo?.profileImg || profileInfo?.profilePhoto;

  const [updateMYProfile, { isLoading: updating }] =
    useUpdateMYProfileMutation();

  const fileUploadHandler = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("data", JSON.stringify({}));

    updateMYProfile(formData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-lg">Loading...</p>
      </div>
    );
  }

  // Prepare combined data for child components
  const combinedData = {
    ...profileInfo,
    email: profileData?.email,
    role: profileData?.role,
    profilePhoto: profilePhoto,
  };

  return (
    <>
      {/* Pass `id` from `data` to `ProfileUpdateModal` */}
      <CustomerProfileUpdateModal
        open={isModalOpen}
        setOpen={setIsModalOpen}
        id={profileData?.id} // Pass the `id` here
      />
      <div className="container mx-auto mt-8 px-4">
        {/* Customer Profile Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
          <p className="text-gray-600">
            Manage your personal information and account settings
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-4">
            {/* Enhanced Profile Image Container */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <div className="relative h-80 w-full overflow-hidden rounded-xl bg-gradient-to-br from-green-50 to-emerald-100 border-2 border-gray-100 flex items-center justify-center group hover:shadow-md transition-shadow duration-200">
                {profilePhoto ? (
                  <div className="relative w-full h-full">
                    <Image
                      height={320}
                      width={320}
                      src={profilePhoto}
                      alt="Customer Profile Photo"
                      className="object-cover w-full h-full rounded-lg"
                      priority
                    />
                    {/* Customer Badge Overlay */}
                    <div className="absolute top-3 right-3 bg-green-600 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      CUSTOMER
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-400 text-center p-8">
                    <div className="bg-green-100 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                      <Upload className="h-10 w-10 text-green-500" />
                    </div>
                    <p className="text-sm font-semibold text-gray-700 mb-2">
                      No profile photo
                    </p>
                    <p className="text-xs text-gray-500">
                      Upload a photo to personalize your profile
                    </p>
                  </div>
                )}
              </div>
            </div>
            {/* Upload and Edit Controls */}
            <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
              {updating ? (
                <div className="text-center py-4">
                  <div className="inline-flex items-center gap-2 text-green-600">
                    <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm font-medium">Uploading...</span>
                  </div>
                </div>
              ) : (
                <AutoFileUploader
                  name="file"
                  label="Update Profile Photo"
                  icon={<Upload className="h-4 w-4" />}
                  onFileUpload={fileUploadHandler}
                  variant="outline"
                />
              )}

              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white shadow-md"
                onClick={() => setIsModalOpen(true)}
                disabled={updating}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile Information
              </Button>
            </div>
          </div>

          <div className="md:col-span-8">
            <CustomerInformation data={combinedData} />
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
