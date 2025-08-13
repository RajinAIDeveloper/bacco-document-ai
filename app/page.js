'use client';
import React, { useState, useEffect } from 'react';
import { ChevronRight, Shield, FileCheck, Zap, Eye, CheckCircle, Upload, BarChart3, Users, Award } from 'lucide-react';
import Link from 'next/link';

const LandingPage = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentStep(prev => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: <Upload className="w-6 h-6" />,
      title: "Smart Document Upload",
      description: "Upload PDFs & images with AI-powered processing"
    },
    {
      icon: <Eye className="w-6 h-6" />,
      title: "Document Classification",
      description: "Automatically identifies Form Kha, invoices, agreements"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Authenticity Verification",
      description: "Validates all 12 Form Kha verification points"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Multi-Format Export",
      description: "Table, JSON, CSV views with export capabilities"
    }
  ];

  const steps = [
    { title: "Upload Documents", icon: <Upload className="w-5 h-5" /> },
    { title: "AI Processing", icon: <Zap className="w-5 h-5" /> },
    { title: "Classification", icon: <FileCheck className="w-5 h-5" /> },
    { title: "Verification Report", icon: <CheckCircle className="w-5 h-5" /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-green-600/10" />
        
        <header className="relative z-10 px-6 py-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Cash Incentive Verifier</h1>
                <p className="text-xs text-gray-600">Cash Incentive Verification System</p>
              </div>
            </div>
            <Link href="/dashboard">
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Get Started
              </button>
            </Link>
            
          </div>
        </header>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className={`transition-all duration-1000 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm mb-6">
                <Award className="w-4 h-4 mr-2" />
                Trusted by Bangladesh Government
              </div>
              
              <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
                Verify Cash Incentive
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600"> Claims Instantly</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                AI-powered document verification for BACCO. Ensure authenticity of Form Kha submissions and supporting documents with 99% accuracy.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/dashboard">
                  <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 shadow-lg">
                    Start Verification
                    <ChevronRight className="w-5 h-5 ml-2 inline" />
                  </button>
                </Link>
                
                <button className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-blue-600 hover:text-blue-600 transition-colors">
                  Watch Demo
                </button>
              </div>
            </div>

            <div className={`transition-all duration-1000 delay-300 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'}`}>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-green-400 rounded-3xl blur-3xl opacity-20 animate-pulse" />
                <div className="relative bg-white rounded-3xl shadow-2xl p-8">
                  <div className="space-y-6">
                    {steps.map((step, index) => (
                      <div key={index} className={`flex items-center p-4 rounded-xl transition-all duration-500 ${
                        currentStep === index 
                          ? 'bg-gradient-to-r from-blue-50 to-green-50 border-2 border-blue-200 transform scale-105' 
                          : 'bg-gray-50 border border-gray-200'
                      }`}>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          currentStep === index 
                            ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white' 
                            : 'bg-gray-200 text-gray-600'
                        }`}>
                          {step.icon}
                        </div>
                        <span className={`ml-4 font-medium ${
                          currentStep === index ? 'text-blue-700' : 'text-gray-600'
                        }`}>
                          {step.title}
                        </span>
                        {currentStep === index && (
                          <div className="ml-auto w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      {/* <div className="py-16 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { number: "99%", label: "Accuracy Rate" },
              { number: "10k+", label: "Documents Verified" },
              { number: "50+", label: "BACCO Members" },
              { number: "24/7", label: "Processing Time" }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div> */}

      {/* Features Section */}
      <div className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Verification Features
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to verify cash incentive claims efficiently
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="w-14 h-14 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Streamline Your Verification Process?
          </h2>
          {/* <p className="text-xl text-blue-100 mb-8">
            Join BACCO members already using our AI-powered verification system
          </p> */}
          <button className="px-10 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors transform hover:scale-105 shadow-xl">
            Start Verifying Documents
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <Shield className="w-6 h-6" />
                <span className="text-lg font-semibold">Cash Incentive Verifier</span>
              </div>
              <p className="text-gray-400">Securing Bangladesh's outsourcing industry</p>
            </div>
            <div className="text-gray-400">
              <p>&copy; 2025 WING A.I. website: https://wingaibd.com</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;