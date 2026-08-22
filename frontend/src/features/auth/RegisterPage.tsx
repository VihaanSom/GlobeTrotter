import React from 'react';
import { Link } from 'react-router-dom';
import Input from '@/components/ui/Input';
import TextArea from '@/components/ui/TextArea';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';

const RegisterPage = () => {
  return (
    <div className="min-h-screen bg-base-200 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-6">Create Your Account</h1>
          <Avatar alt="Upload" size="xl" showUploadOverlay />
        </div>
        
        <form className="bg-base-100 rounded-2xl shadow-sm border border-base-200 p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <Input label="FIRST NAME" required />
            <Input label="LAST NAME" required />
            <Input label="EMAIL ADDRESS" type="email" required />
            <Input label="PHONE NUMBER" type="tel" />
            <Input label="CITY" />
            <Input label="COUNTRY" />
            <div className="md:col-span-2">
              <TextArea label="ADDITIONAL INFORMATION" rows={4} />
            </div>
          </div>
          
          <div className="mt-8 flex flex-col items-center gap-4">
            <Button type="button" variant="primary" size="lg" className="w-full md:w-auto md:min-w-[300px]">
              REGISTER USER →
            </Button>
            <div className="text-sm">
              <span className="text-base-content/60">Already have an account? </span>
              <Link to="/login" className="text-primary font-bold hover:underline">
                Log in
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
