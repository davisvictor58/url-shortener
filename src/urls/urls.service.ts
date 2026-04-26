import { Injectable, NotFoundException } from '@nestjs/common';
import { Url, UrlDocument } from './schemas/url.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class UrlsService {
  constructor(@InjectModel(Url.name) private urlModel: Model<UrlDocument>) {}

  async create(url: string): Promise<UrlDocument> {
    let finalUrl = {
      originalUrl: url,
      shortUrl: Math.random().toString(36).substring(2, 7),
    };
    return await this.urlModel.create(finalUrl);
  }

  async findAll(page: number, limit: number): Promise<UrlDocument[]> {
    const urls = await this.urlModel.find().skip((page - 1) * limit).limit(limit).exec();
    return urls;
  }

  async findOne(shortUrl: string): Promise<UrlDocument | null> {
    return await this.urlModel.findOne({ shortUrl });
  }

  async remove(url: string): Promise<void> {
    const deleted = await this.urlModel.findOneAndDelete({ shortUrl: url });
    if (!deleted) {
      throw new NotFoundException(`Short URL not found for code: ${url}`);
    }
    // return deleted;
  }
}
