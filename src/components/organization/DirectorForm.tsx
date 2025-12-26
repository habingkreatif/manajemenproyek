"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Director } from "@/domain/models/director";
import { RTDBDirectorRepository } from "@/data/repositories/directorRepository";
import { Save } from "lucide-react";
import { getCompensationRule } from "@/constants/compensation";

interface DirectorFormProps {
  initialData?: Director | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function DirectorForm({ initialData, onSuccess, onCancel }: DirectorFormProps) {
  const repo = new RTDBDirectorRepository();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Director>>(
    initialData || {
      name: "",
      photoUrl: "",
      positions: [],
    }
  );

  // Removed auto-fee logic here as positions are managed in Org chart


  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData && initialData.id) {
        await repo.updateDirector(initialData.id, formData);
      } else {
        await repo.createDirector(formData as Director);
      }
      onSuccess();
    } catch (error) {
      console.error("Failed to save director", error);
    } finally {
      setLoading(false);
    }
  };

 
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          name="name"
          placeholder="e.g. John Doe"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="photoUrl">Photo URL (Optional)</Label>
        <Input
          id="photoUrl"
          name="photoUrl"
          placeholder="e.g. https://example.com/photo.jpg"
          value={formData.photoUrl || ""}
          onChange={handleChange}
        />
        <p className="text-[10px] text-muted-foreground">Direct link to image (jpg, png, etc). Leave empty to use auto-generated avatar.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="e.g. john@company.com"
              value={formData.email || ""}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="e.g. 08123456789"
              value={formData.phone || ""}
              onChange={handleChange}
            />
          </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          name="address"
          placeholder="Complete home address"
          value={formData.address || ""}
          onChange={handleChange}
        />
      </div>
    
      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          {initialData?.id ? "Save Changes" : "Save Employee"}
        </Button>
      </div>
    </form>
  );
}
