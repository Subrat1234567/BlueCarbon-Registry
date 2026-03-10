import React, { useState } from 'react';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';

const HelpPage = () => {
  const [activeTab, setActiveTab] = useState('faq');
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    {
      question: "How do I register a new carbon project?",
      answer: "Navigate to the Project Registration page, fill out the required information including project details, location, and documentation. Submit the form for verification by our team."
    },
    {
      question: "What is MRV (Monitoring, Reporting, and Verification)?",
      answer: "MRV is a process that ensures carbon projects are accurately monitored, their carbon sequestration is properly reported, and the data is independently verified by qualified third parties."
    },
    {
      question: "How do I connect my wallet for blockchain integration?",
      answer: "Go to the Blockchain Integration page and click 'Connect MetaMask'. Make sure you have MetaMask installed in your browser. Once connected, you can mint, transfer, and manage carbon credit tokens."
    },
    {
      question: "What types of projects are eligible for carbon credits?",
      answer: "Eligible projects include mangrove restoration, seagrass conservation, salt marsh protection, and other blue carbon ecosystems that sequester carbon dioxide from the atmosphere."
    },
    {
      question: "How long does the verification process take?",
      answer: "The verification process typically takes 2-4 weeks depending on the complexity of the project and the availability of verifiers. You'll receive email updates throughout the process."
    },
    {
      question: "Can I trade carbon credits on the platform?",
      answer: "Yes, once your carbon credits are verified and minted as tokens, you can trade them on supported exchanges or transfer them to other users through the blockchain integration."
    }
  ];

  const tutorials = [
    {
      title: "Getting Started with BlueCarbon Registry",
      description: "Learn the basics of using our platform",
      duration: "5 min read",
      category: "Getting Started"
    },
    {
      title: "Project Registration Guide",
      description: "Step-by-step guide to registering your carbon project",
      duration: "10 min read",
      category: "Projects"
    },
    {
      title: "Understanding MRV Process",
      description: "Learn about monitoring, reporting, and verification",
      duration: "8 min read",
      category: "MRV"
    },
    {
      title: "Blockchain Integration Tutorial",
      description: "Connect your wallet and manage carbon credit tokens",
      duration: "12 min read",
      category: "Blockchain"
    },
    {
      title: "IoT Sensor Setup",
      description: "Set up environmental sensors for data collection",
      duration: "15 min read",
      category: "IoT"
    }
  ];

  const contactMethods = [
    {
      icon: "Mail",
      title: "Email Support",
      description: "Get help via email",
      contact: "support@bluecarbonregistry.org",
      responseTime: "24 hours"
    },
    {
      icon: "MessageCircle",
      title: "Live Chat",
      description: "Chat with our support team",
      contact: "Available 9 AM - 6 PM UTC",
      responseTime: "Immediate"
    },
    {
      icon: "Phone",
      title: "Phone Support",
      description: "Call our support team",
      contact: "+1 (555) 123-4567",
      responseTime: "Business hours"
    }
  ];

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto py-8 px-4">
        <div className="flex items-center space-x-4 mb-8">
          <Icon name="HelpCircle" size={32} className="text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Help & Support</h1>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Icon name="Search" size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search help articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-md bg-background text-foreground"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-8 border-b border-border">
          <button
            onClick={() => setActiveTab('faq')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'faq'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            FAQ
          </button>
          <button
            onClick={() => setActiveTab('tutorials')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'tutorials'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Tutorials
          </button>
          <button
            onClick={() => setActiveTab('contact')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'contact'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Contact Support
          </button>
        </div>

        {/* FAQ Tab */}
        {activeTab === 'faq' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground mb-6">Frequently Asked Questions</h2>
            {filteredFaqs.map((faq, index) => (
              <div key={index} className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-3">{faq.question}</h3>
                <p className="text-muted-foreground">{faq.answer}</p>
              </div>
            ))}
            {filteredFaqs.length === 0 && (
              <div className="text-center py-8">
                <Icon name="Search" size={48} className="mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No results found for "{searchQuery}"</p>
              </div>
            )}
          </div>
        )}

        {/* Tutorials Tab */}
        {activeTab === 'tutorials' && (
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-6">Tutorials & Guides</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tutorials.map((tutorial, index) => (
                <div key={index} className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                      {tutorial.category}
                    </span>
                    <span className="text-xs text-muted-foreground">{tutorial.duration}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{tutorial.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{tutorial.description}</p>
                  <button className="text-primary hover:text-primary/80 text-sm font-medium">
                    Read Tutorial →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact Tab */}
        {activeTab === 'contact' && (
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-6">Contact Support</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {contactMethods.map((method, index) => (
                <div key={index} className="bg-card border border-border rounded-lg p-6 text-center">
                  <Icon name={method.icon} size={32} className="mx-auto text-primary mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">{method.title}</h3>
                  <p className="text-muted-foreground mb-3">{method.description}</p>
                  <p className="text-sm font-medium text-foreground mb-2">{method.contact}</p>
                  <p className="text-xs text-muted-foreground">Response time: {method.responseTime}</p>
                </div>
              ))}
            </div>

            {/* Contact Form */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-xl font-semibold text-foreground mb-6">Send us a Message</h3>
              <form className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="bg-primary text-primary-foreground px-6 py-2 rounded-md hover:bg-primary/90 transition-colors"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default HelpPage;
